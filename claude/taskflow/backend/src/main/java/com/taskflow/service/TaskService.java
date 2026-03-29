package com.taskflow.service;

import com.taskflow.dto.request.TaskRequest;
import com.taskflow.dto.response.PagedResponse;
import com.taskflow.dto.response.TaskResponse;
import com.taskflow.entity.Task;
import com.taskflow.entity.User;
import com.taskflow.exception.AccessDeniedException;
import com.taskflow.exception.ResourceNotFoundException;
import com.taskflow.repository.TaskRepository;
import com.taskflow.repository.UserRepository;
import com.taskflow.security.UserDetailsImpl;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

// import java.util.List;
// import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    // ---- User Operations ----

    @Transactional
    public TaskResponse createTask(TaskRequest request) {
        UserDetailsImpl currentUser = getCurrentUser();
        User user = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", currentUser.getId()));

        Task task = Task.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .status(request.getStatus() != null ? request.getStatus() : Task.Status.TODO)
                .priority(request.getPriority() != null ? request.getPriority() : Task.Priority.MEDIUM)
                .dueDate(request.getDueDate())
                .user(user)
                .build();

        Task saved = taskRepository.save(task);
        log.info("Task created: {} by user: {}", saved.getId(), currentUser.getUsername());
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public PagedResponse<TaskResponse> getMyTasks(int page, int size, String sortBy, String direction,
                                                   Task.Status status, Task.Priority priority, String search) {
        UserDetailsImpl currentUser = getCurrentUser();

        Sort sort = direction.equalsIgnoreCase("asc")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<Task> tasks = taskRepository.findByFilters(
                currentUser.getId(), status, priority, search, pageable);

        Page<TaskResponse> responsePage = tasks.map(this::mapToResponse);
        return PagedResponse.from(responsePage);
    }

    @Transactional(readOnly = true)
    public TaskResponse getTaskById(Long taskId) {
        Task task = findTaskById(taskId);
        ensureOwnerOrAdmin(task);
        return mapToResponse(task);
    }

    @Transactional
    public TaskResponse updateTask(Long taskId, TaskRequest request) {
        Task task = findTaskById(taskId);
        ensureOwnerOrAdmin(task);

        if (request.getTitle() != null) task.setTitle(request.getTitle());
        if (request.getDescription() != null) task.setDescription(request.getDescription());
        if (request.getStatus() != null) task.setStatus(request.getStatus());
        if (request.getPriority() != null) task.setPriority(request.getPriority());
        if (request.getDueDate() != null) task.setDueDate(request.getDueDate());

        Task updated = taskRepository.save(task);
        log.info("Task updated: {}", updated.getId());
        return mapToResponse(updated);
    }

    @Transactional
    public void deleteTask(Long taskId) {
        Task task = findTaskById(taskId);
        ensureOwnerOrAdmin(task);
        taskRepository.delete(task);
        log.info("Task deleted: {}", taskId);
    }

    // ---- Admin Operations ----

    @Transactional(readOnly = true)
    public PagedResponse<TaskResponse> getAllTasks(int page, int size, String sortBy, String direction,
                                                    Task.Status status, Task.Priority priority, String search) {
        Sort sort = direction.equalsIgnoreCase("asc")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<Task> tasks = taskRepository.findAllByFilters(status, priority, search, pageable);
        Page<TaskResponse> responsePage = tasks.map(this::mapToResponse);
        return PagedResponse.from(responsePage);
    }

    // ---- Stats ----

    public java.util.Map<String, Long> getMyStats() {
        UserDetailsImpl currentUser = getCurrentUser();
        Long userId = currentUser.getId();

        return java.util.Map.of(
                "total", taskRepository.countByUserId(userId),
                "todo", taskRepository.countByUserIdAndStatus(userId, Task.Status.TODO),
                "inProgress", taskRepository.countByUserIdAndStatus(userId, Task.Status.IN_PROGRESS),
                "done", taskRepository.countByUserIdAndStatus(userId, Task.Status.DONE)
        );
    }

    // ---- Helpers ----

    private Task findTaskById(Long taskId) {
        return taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task", taskId));
    }

    private void ensureOwnerOrAdmin(Task task) {
        UserDetailsImpl currentUser = getCurrentUser();
        boolean isAdmin = currentUser.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        if (!isAdmin && !task.getUser().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException("You don't have permission to access this task");
        }
    }

    private UserDetailsImpl getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return (UserDetailsImpl) authentication.getPrincipal();
    }

    private TaskResponse mapToResponse(Task task) {
        return TaskResponse.builder()
                .id(task.getId())
                .title(task.getTitle())
                .description(task.getDescription())
                .status(task.getStatus())
                .priority(task.getPriority())
                .dueDate(task.getDueDate())
                .userId(task.getUser().getId())
                .username(task.getUser().getUsername())
                .createdAt(task.getCreatedAt())
                .updatedAt(task.getUpdatedAt())
                .build();
    }
}
