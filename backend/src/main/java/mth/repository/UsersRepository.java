package mth.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import mth.models.Users;

@Repository
public interface UsersRepository extends JpaRepository<Users, Long> {
	
	@Query("select U.role from Users U where U.email=:username and U.password=:password")
	public Object validateCredentials(@Param("username") String username, @Param("password") String password);
	
	@Query("select U.id from Users U where U.email=:email")
	public Object checkByEmail(@Param("email") String email);
	
	@Query("select U from Users U where U.email=:email")
	public Object findByEmail(@Param("email") String email);
	
	@Query("select M from Menus M, Rolesmapping R where M.mid = R.id.mid and R.id.role = :role")
	public List<Object> getMenus(@Param("role") Long role);

	@Query("select U from Users U where U.verificationToken = :token")
	public Users findByVerificationToken(@Param("token") String token);

	@Query("select U from Users U where U.resetToken = :token")
	public Users findByResetToken(@Param("token") String token);
}
