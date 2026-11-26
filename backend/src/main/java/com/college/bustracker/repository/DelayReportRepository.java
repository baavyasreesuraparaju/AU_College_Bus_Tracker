package com.college.bustracker.repository;

import com.college.bustracker.entity.DelayReport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DelayReportRepository extends JpaRepository<DelayReport, Long> {
    List<DelayReport> findAllByOrderByReportedAtDesc();
    List<DelayReport> findByStatusOrderByReportedAtDesc(String status);
    List<DelayReport> findByBusIdOrderByReportedAtDesc(Long busId);
    void deleteByBusId(Long busId);
    void deleteByDriverId(Long driverId);
}
