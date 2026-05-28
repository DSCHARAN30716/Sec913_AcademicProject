package mth;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.jdbc.core.JdbcTemplate;

@SpringBootApplication
public class CoreservicesApplication {

	public static void main(String[] args) {
		SpringApplication.run(CoreservicesApplication.class, args);
	}

	@Bean
	CommandLineRunner seedDefaultRoles(JdbcTemplate jdbcTemplate) {
		return args -> {
			jdbcTemplate.update(
				"insert into roles (role, rolename) values (?, ?) on conflict (role) do update set rolename = excluded.rolename",
				1L,
				"User"
			);
			jdbcTemplate.update(
				"insert into roles (role, rolename) values (?, ?) on conflict (role) do update set rolename = excluded.rolename",
				2L,
				"Manager"
			);
			jdbcTemplate.update(
				"insert into roles (role, rolename) values (?, ?) on conflict (role) do update set rolename = excluded.rolename",
				3L,
				"Admin"
			);
			jdbcTemplate.update(
				"insert into roles (role, rolename) values (?, ?) on conflict (role) do update set rolename = excluded.rolename",
				4L,
				"TaskManager"
			);
		};
	}

}
