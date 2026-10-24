package com.college.bustracker.repository;

import com.college.bustracker.entity.Announcement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AnnouncementRepository extends JpaRepository<Announcement, Long> {
    List<Announcement> findAllByOrderByPublishedAtDesc();
    List<Announcement> findByTargetTypeOrTargetBusIdOrderByPublishedAtDesc(String targetType, Long targetBusId);
}
