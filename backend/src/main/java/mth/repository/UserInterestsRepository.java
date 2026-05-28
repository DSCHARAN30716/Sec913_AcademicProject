package mth.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import jakarta.transaction.Transactional;
import mth.models.UserInterests;

@Repository
public interface UserInterestsRepository extends JpaRepository<UserInterests, Long> {
	
	List<UserInterests> findByUserId(Long userId);
	
	@Transactional
	@Modifying
	@Query("delete from UserInterests ui where ui.userId = :userId")
	void deleteByUserId(@Param("userId") Long userId);
}
