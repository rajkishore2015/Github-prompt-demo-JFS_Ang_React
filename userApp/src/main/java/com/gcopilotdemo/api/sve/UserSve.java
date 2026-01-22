package com.gcopilotdemo.api.sve;

import com.gcopilotdemo.api.model.User;
import com.gcopilotdemo.api.model.UserCreateDto;
import com.gcopilotdemo.api.model.UserDto;
import com.gcopilotdemo.api.model.UserUpdateDto;
import com.gcopilotdemo.api.repo.UserRepo;
import com.gcopilotdemo.api.sve.exception.UserNotFoundException;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class UserSve {
    private final UserRepo userRepo;

    public UserSve(UserRepo userRepo) {
        this.userRepo = userRepo;
    }

    public UserDto create(UserCreateDto dto) {
        User user = new User();
        user.setName(dto.getName());
        user.setEmail(dto.getEmail());
        user.setAge(dto.getAge());
        return toDto(userRepo.save(user));
    }

    @Transactional(readOnly = true)
    public UserDto getById(Long id) {
        return toDto(getEntity(id));
    }

    @Transactional(readOnly = true)
    public List<UserDto> list() {
        return userRepo.findAll(Sort.by("id")).stream()
            .map(this::toDto)
            .toList();
    }

    public UserDto update(Long id, UserUpdateDto dto) {
        User user = getEntity(id);
        user.setName(dto.getName());
        user.setEmail(dto.getEmail());
        user.setAge(dto.getAge());
        return toDto(userRepo.save(user));
    }

    public void delete(Long id) {
        User user = getEntity(id);
        userRepo.delete(user);
    }

    private User getEntity(Long id) {
        return userRepo.findById(id)
            .orElseThrow(() -> new UserNotFoundException(id));
    }

    private UserDto toDto(User user) {
        return new UserDto(user.getId(), user.getName(), user.getEmail(), user.getAge());
    }
}
