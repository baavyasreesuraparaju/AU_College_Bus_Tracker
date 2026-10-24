package com.college.bustracker.repository;

import com.college.bustracker.entity.CollegeEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface CollegeEventRepository extends JpaRepository<CollegeEvent, Long> {
    Optional<CollegeEvent> findByEventDate(LocalDate date);
    List<CollegeEvent> findAllByOrderByEventDateAsc();
}
