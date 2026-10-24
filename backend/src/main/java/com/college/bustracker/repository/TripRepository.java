package com.college.bustracker.repository;

import com.college.bustracker.entity.Trip;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TripRepository extends JpaRepository<Trip, Long> {
    Optional<Trip> findFirstByBusIdAndStatusOrderByStartTimeDesc(Long busId, String status);
    Optional<Trip> findFirstByBusIdOrderByStartTimeDesc(Long busId);
}
