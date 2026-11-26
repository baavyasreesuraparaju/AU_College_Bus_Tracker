package com.college.bustracker.repository;

import com.college.bustracker.entity.BusLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface BusLocationRepository extends JpaRepository<BusLocation, Long> {
    Optional<BusLocation> findFirstByBusIdOrderByTimestampDesc(Long busId);
    void deleteByBusId(Long busId);
}
