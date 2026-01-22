package com.gcopilotdemo.api

import com.gcopilotdemo.api.model.User
import com.gcopilotdemo.api.model.UserCreateDto
import com.gcopilotdemo.api.model.UserDto
import com.gcopilotdemo.api.model.UserUpdateDto
import com.gcopilotdemo.api.sve.exception.UserNotFoundException
import spock.lang.Specification

class UserModelSpec extends Specification {
    def "user entity getters, setters and constructor"() {
        when: "using setters"
        def user = new User()
        user.setId(1L)
        user.setName("Test")
        user.setEmail("test@example.com")
        user.setAge(25)

        then:
        user.getId() == 1L
        user.getName() == "Test"
        user.getEmail() == "test@example.com"
        user.getAge() == 25

        when: "using all-args constructor"
        def user2 = new User(2L, "Bob", "bob@example.com", 40)

        then:
        user2.getId() == 2L
        user2.getName() == "Bob"
        user2.getEmail() == "bob@example.com"
        user2.getAge() == 40
    }

    def "dto constructors and getters"() {
        when:
        def createDto = new UserCreateDto("Alice", "alice@example.com", 30)
        def updateDto = new UserUpdateDto("Alice2", "alice2@example.com", 31)
        def dto = new UserDto(3L, "Carl", "carl@example.com", 28)

        then:
        createDto.getName() == "Alice"
        createDto.getEmail() == "alice@example.com"
        createDto.getAge() == 30

        and:
        updateDto.getName() == "Alice2"
        updateDto.getEmail() == "alice2@example.com"
        updateDto.getAge() == 31

        and:
        dto.getId() == 3L
        dto.getName() == "Carl"
        dto.getEmail() == "carl@example.com"
        dto.getAge() == 28
    }

    def "dto setters"() {
        when:
        def createDto = new UserCreateDto()
        createDto.setName("X")
        createDto.setEmail("x@example.com")
        createDto.setAge(10)

        def updateDto = new UserUpdateDto()
        updateDto.setName("Y")
        updateDto.setEmail("y@example.com")
        updateDto.setAge(11)

        def dto = new UserDto()
        dto.setId(9L)
        dto.setName("Z")
        dto.setEmail("z@example.com")
        dto.setAge(12)

        then:
        createDto.getName() == "X"
        createDto.getEmail() == "x@example.com"
        createDto.getAge() == 10

        and:
        updateDto.getName() == "Y"
        updateDto.getEmail() == "y@example.com"
        updateDto.getAge() == 11

        and:
        dto.getId() == 9L
        dto.getName() == "Z"
        dto.getEmail() == "z@example.com"
        dto.getAge() == 12
    }

    def "user not found exception message"() {
        when:
        def ex = new UserNotFoundException(42L)

        then:
        ex.message == "User not found: 42"
    }
}
