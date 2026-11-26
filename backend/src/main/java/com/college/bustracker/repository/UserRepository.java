package com.college.bustracker.repository;

import com.college.bustracker.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    Optional<User> findByUsernameAndRole(String username, String role);
    List<User> findByRole(String role);
    List<User> findBySelectedBusId(Long selectedBusId);
}
