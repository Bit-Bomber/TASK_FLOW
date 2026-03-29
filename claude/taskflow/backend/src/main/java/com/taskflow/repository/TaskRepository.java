package com.taskflow.repository;

import com.taskflow.entity.Task;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    Page<Task> findByUserId(Long userId, Pageable pageable);

    Page<Task> findByUserIdAndStatus(Long userId, Task.Status status, Pageable pageable);

    Page<Task> findByUserIdAndPriority(Long userId, Task.Priority priority, Pageable pageable);

    @Query("SELECT t FROM Task t WHERE t.user.id = :userId " +
           "AND (:status IS NULL OR t.status = :status) " +
           "AND (:priority IS NULL OR t.priority = :priority) " +
           "AND (:search IS NULL OR LOWER(t.title) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Task> findByFilters(@Param("userId") Long userId,
                              @Param("status") Task.Status status,
                              @Param("priority") Task.Priority priority,
                              @Param("search") String search,
                              Pageable pageable);

    // Admin: all tasks with filters
    @Query("SELECT t FROM Task t WHERE " +
           "(:status IS NULL OR t.status = :status) " +
           "AND (:priority IS NULL OR t.priority = :priority) " +
           "AND (:search IS NULL OR LOWER(t.title) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Task> findAllByFilters(@Param("status") Task.Status status,
                                 @Param("priority") Task.Priority priority,
                                 @Param("search") String search,
                                 Pageable pageable);

    Long countByUserId(Long userId);

    Long countByUserIdAndStatus(Long userId, Task.Status status);
}
