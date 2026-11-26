package com.college.bustracker.repository;

import com.college.bustracker.entity.BusSchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BusScheduleRepository extends JpaRepository<BusSchedule, Long> {
    List<BusSchedule> findByScheduleType(String scheduleType);
    List<BusSchedule> findByBusId(Long busId);
    void deleteByBusId(Long busId);
}
