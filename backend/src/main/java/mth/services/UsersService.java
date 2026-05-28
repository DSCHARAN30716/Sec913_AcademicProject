package mth.services;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import org.mindrot.jbcrypt.BCrypt;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;
import mth.models.Menus;
import mth.models.Roles;
import mth.models.UserInterests;
import mth.models.Users;
import mth.repository.UserInterestsRepository;
import mth.repository.UsersRepository;

@Service
public class UsersService {
	
	@Autowired
	UsersRepository UR;
	
	@Autowired
	UserInterestsRepository UIR;
	
	@Autowired
	EmailService emailService;
	
	@Autowired
	JwtService JWT;

	@Autowired
	EntityManager EM;
		
	@Transactional
	public Object signup(Users U)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			Object id = UR.checkByEmail(U.getEmail());
			if(id != null)
			{				
				response.put("code", 501);
				response.put("message", "Email ID already registered");
			}
			else
			{
				if(U.getRole() == 0)
					U.setRole(1);		//Setting default role to the new user
				
				U.setStatus(1);
				
				// Secure password hashing
				String hashedPassword = BCrypt.hashpw(U.getPassword(), BCrypt.gensalt());
				U.setPassword(hashedPassword);
				
				// Set default avatar if not present
				if (U.getAvatar() == null || U.getAvatar().isBlank()) {
					U.setAvatar("avatar_1.png");
				}
				
				U.setVerificationToken(null);
				
				UR.save(U);			//Insert into the database table (users)
				
				// Save interests if provided
				if (U.getInterests() != null && !U.getInterests().isEmpty()) {
					for (String interest : U.getInterests()) {
						UserInterests ui = new UserInterests();
						ui.setUserId(U.getId());
						ui.setInterest(interest);
						UIR.save(ui);
					}
				}
				
				response.put("code", 200);
				response.put("message", "User account has been created. You can sign in now.");
			}
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}
	
	public Object signin(Map<String, Object> data)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			String username = data.get("username").toString();
			String rawPassword = data.get("password").toString();
			
			Users user = (Users) UR.findByEmail(username);
			if (user != null)
			{
				boolean passwordMatches = false;
				String storedPassword = user.getPassword();
				
				if (storedPassword != null && (storedPassword.startsWith("$2a$") || storedPassword.startsWith("$2b$") || storedPassword.startsWith("$2y$"))) {
					try {
						passwordMatches = BCrypt.checkpw(rawPassword, storedPassword);
					} catch (Exception e) {
						passwordMatches = rawPassword.equals(storedPassword);
					}
				} else {
					// Legacy plain-text password (e.g. seeded in data.sql)
					passwordMatches = rawPassword.equals(storedPassword);
					
					// Auto-upgrade password to secure BCrypt hash on successful login
					if (passwordMatches) {
						try {
							user.setPassword(BCrypt.hashpw(rawPassword, BCrypt.gensalt()));
							UR.save(user);
						} catch (Exception e) {
							// Ignored (doesn't block login)
						}
					}
				}
				
				if (passwordMatches) {
					response.put("code", 200);
					response.put("jwt", JWT.generateJWT(user.getEmail(), user.getRole(), user.getId()));
				} else {
					response.put("code", 404);
					response.put("message", "Invalid Credentials!");
				}
			}
			else
			{
				response.put("code", 404);
				response.put("message", "Invalid Credentials!");
			}
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}
	
	@Transactional
	public Object forgotPassword(Map<String, Object> data) {
		Map<String, Object> response = new HashMap<>();
		try {
			String email = data.get("email").toString();
			Users user = (Users) UR.findByEmail(email);
			if (user == null) {
				response.put("code", 404);
				response.put("message", "Email not registered.");
				return response;
			}
			
			String token = UUID.randomUUID().toString();
			user.setResetToken(token);
			user.setResetTokenExpiry(LocalDateTime.now().plusHours(1));
			UR.save(user);
			
			// Send forgot password email
			String subject = "Reset Your Password - Event Calendar Hub";
			String body = "Hi " + user.getFullname() + ",\n\n" +
			              "You requested a password reset. Your reset token is:\n" +
			              token + "\n\n" +
			              "Please copy this token and use it inside the application to choose a new password. It will expire in 1 hour.\n\n" +
			              "If you did not request this, you can safely ignore this email.";
			emailService.sendEmail(user.getEmail(), subject, body);
			
			response.put("code", 200);
			response.put("message", "Password reset token sent to your email.");
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}
	
	@Transactional
	public Object resetPassword(Map<String, Object> data) {
		Map<String, Object> response = new HashMap<>();
		try {
			String token = data.get("token").toString();
			String newPassword = data.get("password").toString();
			
			Users user = UR.findByResetToken(token);
			if (user == null) {
				response.put("code", 404);
				response.put("message", "Invalid or expired reset token.");
				return response;
			}
			
			if (user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
				response.put("code", 400);
				response.put("message", "Reset token has expired.");
				return response;
			}
			
			String hashedPassword = BCrypt.hashpw(newPassword, BCrypt.gensalt());
			user.setPassword(hashedPassword);
			user.setResetToken(null);
			user.setResetTokenExpiry(null);
			UR.save(user);
			
			response.put("code", 200);
			response.put("message", "Password reset successful.");
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}
	
	@Transactional
	public Object updateProfile(String token, Map<String, Object> data) {
		Map<String, Object> response = new HashMap<>();
		try {
			Map<String, Object> payload = JWT.validateJWT(token);
			String email = payload.get("username").toString();
			Users user = (Users) UR.findByEmail(email);
			if (user == null) {
				response.put("code", 404);
				response.put("message", "User not found.");
				return response;
			}
			
			if (data.containsKey("fullname")) {
				user.setFullname(data.get("fullname").toString());
			}
			if (data.containsKey("phone")) {
				user.setPhone(data.get("phone").toString());
			}
			if (data.containsKey("avatar")) {
				user.setAvatar(data.get("avatar").toString());
			}
			
			UR.save(user);
			
			// Update interests
			if (data.containsKey("interests")) {
				UIR.deleteByUserId(user.getId());
				List<?> interests = (List<?>) data.get("interests");
				for (Object interest : interests) {
					UserInterests ui = new UserInterests();
					ui.setUserId(user.getId());
					ui.setInterest(interest.toString());
					UIR.save(ui);
				}
			}
			
			response.put("code", 200);
			response.put("message", "Profile updated successfully.");
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}
	
	public Object uinfo(String token)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			Map<String, Object> payload = JWT.validateJWT(token);
	        String email = (String) payload.get("username");
	        Users U = (Users) UR.findByEmail(email);
	        
	        List<Menus> menuList = EM.createQuery("select M from Menus M order by M.mid", Menus.class).getResultList();
	        List<UserInterests> userInterestsList = UIR.findByUserId(U.getId());
	        List<String> interests = userInterestsList.stream().map(UserInterests::getInterest).collect(Collectors.toList());
			
	        response.put("code", 200);
	        response.put("id", U.getId());
	        response.put("fullname", U.getFullname());
	        response.put("email", U.getEmail());
	        response.put("phone", U.getPhone());
	        response.put("role", U.getRole());
	        response.put("password", U.getPassword()); // Shows hash
	        response.put("avatar", U.getAvatar());
	        response.put("interests", interests);
	        response.put("menulist", menuList);
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object users(String token)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			JWT.validateJWT(token);

			List<?> users = EM.createQuery(
				"select new map(U.id as id, U.fullname as fullname, U.phone as phone, U.email as email, U.role as role, R.rolename as rolename, U.status as status) " +
				"from Users U left join Roles R on R.role = U.role order by U.id"
			).getResultList();

			response.put("code", 200);
			response.put("users", users);
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object roles(String token)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			JWT.validateJWT(token);
			response.put("code", 200);
			response.put("roles", EM.createQuery("select R from Roles R order by R.role", Roles.class).getResultList());
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	@Transactional
	public Object addRole(String token, Roles R)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			JWT.validateJWT(token);
			if (R.getRole() == null || R.getRole() == 0L) {
				Number maxRole = (Number) EM.createQuery("select max(r.role) from Roles r").getSingleResult();
				R.setRole(maxRole == null ? 1L : maxRole.longValue() + 1L);
			}
			EM.persist(R);
			EM.flush();
			response.put("code", 200);
			response.put("message", "Role saved.");
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	@Transactional
	public Object deleteRole(String token, Long role)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			JWT.validateJWT(token);
			if(role == 1L || role == 3L)
			{
				response.put("code", 501);
				response.put("message", "Core roles cannot be deleted.");
				return response;
			}

			EM.createNativeQuery("delete from rolesmapping where role = :role")
				.setParameter("role", role)
				.executeUpdate();
			int usersUpdated = EM.createNativeQuery("update users set role = 1 where role = :role")
				.setParameter("role", role)
				.executeUpdate();
			Roles existingRole = EM.find(Roles.class, role);
			if(existingRole == null)
			{
				response.put("code", 404);
				response.put("message", "Role not found.");
				return response;
			}

			EM.remove(existingRole);
			EM.flush();
			response.put("code", 200);
			response.put("message", usersUpdated > 0 ? "Role deleted. Assigned users moved to User role." : "Role deleted.");
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object menus(String token)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			JWT.validateJWT(token);
			response.put("code", 200);
			response.put("menus", EM.createQuery("select M from Menus M order by M.mid", Menus.class).getResultList());
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	@Transactional
	public Object addMenu(String token, Menus M)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			JWT.validateJWT(token);
			if(M.getIcon() == null || M.getIcon().isBlank())
				M.setIcon("dashboard.png");
			if (M.getMid() == null || M.getMid() == 0L) {
				Number maxMid = (Number) EM.createQuery("select max(m.mid) from Menus m").getSingleResult();
				M.setMid(maxMid == null ? 1L : maxMid.longValue() + 1L);
			}
			EM.persist(M);
			EM.flush();
			response.put("code", 200);
			response.put("message", "Menu saved.");
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	@Transactional
	public Object deleteMenu(String token, Long mid)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			JWT.validateJWT(token);
			EM.createNativeQuery("delete from rolesmapping where mid = :mid")
				.setParameter("mid", mid)
				.executeUpdate();
			Menus existingMenu = EM.find(Menus.class, mid);
			if(existingMenu == null)
			{
				response.put("code", 404);
				response.put("message", "Menu not found.");
				return response;
			}

			EM.remove(existingMenu);
			EM.flush();
			response.put("code", 200);
			response.put("message", "Menu deleted.");
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	@Transactional
	public Object saveRoleMapping(String token, Map<String, Object> data)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			JWT.validateJWT(token);
			Number role = (Number) data.get("role");
			List<?> mids = (List<?>) data.get("mids");

			EM.createNativeQuery("delete from rolesmapping where role = :role")
				.setParameter("role", role.longValue())
				.executeUpdate();

			for(Object mid : mids)
			{
				Number menuId = (Number) mid;
				EM.createNativeQuery("insert into rolesmapping (role, mid) values (:role, :mid)")
					.setParameter("role", role.longValue())
					.setParameter("mid", menuId.longValue())
					.executeUpdate();
			}

			response.put("code", 200);
			response.put("message", "Role mapping saved.");
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	@Transactional
	public Object deleteUser(String token, Long id)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			JWT.validateJWT(token);

			// Delete registrations for this user first
			EM.createNativeQuery("delete from registrations where user_id = :userId")
				.setParameter("userId", id)
				.executeUpdate();

			// Delete interests
			UIR.deleteByUserId(id);

			// Delete user
			Users user = EM.find(Users.class, id);
			if (user == null) {
				response.put("code", 404);
				response.put("message", "User not found.");
				return response;
			}
			EM.remove(user);
			EM.flush();

			response.put("code", 200);
			response.put("message", "User deleted.");
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}
}
