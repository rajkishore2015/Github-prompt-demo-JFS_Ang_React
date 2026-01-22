package com.gcopilotdemo.api

import com.fasterxml.jackson.databind.ObjectMapper
import com.gcopilotdemo.api.UserAppApplication
import com.gcopilotdemo.api.model.UserCreateDto
import com.gcopilotdemo.api.model.UserUpdateDto
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.http.MediaType
import org.springframework.test.context.ContextConfiguration
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.setup.MockMvcBuilders
import org.springframework.web.context.WebApplicationContext
import spock.lang.Specification

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@ContextConfiguration(classes = UserAppApplication)
@AutoConfigureMockMvc
class UserAppSpec extends Specification {
    @Autowired
    MockMvc mockMvc

    @Autowired
    ObjectMapper objectMapper

    @Autowired
    WebApplicationContext webApplicationContext

    def setup() {
        if (mockMvc == null && webApplicationContext != null) {
            mockMvc = MockMvcBuilders.webAppContextSetup(webApplicationContext).build()
        }
        if (objectMapper == null && webApplicationContext != null) {
            objectMapper = webApplicationContext.getBean(ObjectMapper)
        }
        if (objectMapper == null) {
            objectMapper = new ObjectMapper()
        }
    }

    def "create, read, list, update, delete user"() {
        given: "a create request"
        def createDto = new UserCreateDto("Alice", "alice@example.com", 30)

        when: "create user"
        def createResult = mockMvc.perform(post("/users")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(createDto)))

        then: "created with id"
        createResult.andExpect(status().isCreated())
            .andExpect(jsonPath('$.id').exists())
            .andExpect(jsonPath('$.name').value("Alice"))
            .andExpect(jsonPath('$.email').value("alice@example.com"))
            .andExpect(jsonPath('$.age').value(30))

        and: "extract id"
        def createdJson = createResult.andReturn().response.contentAsString
        def createdMap = objectMapper.readValue(createdJson, Map)
        def userId = createdMap.id

        when: "get by id"
        def getResult = mockMvc.perform(get("/users/{id}", userId))

        then:
        getResult.andExpect(status().isOk())
            .andExpect(jsonPath('$.id').value(userId))
            .andExpect(jsonPath('$.name').value("Alice"))

        when: "list users"
        def listResult = mockMvc.perform(get("/users"))

        then:
        listResult.andExpect(status().isOk())
            .andExpect(jsonPath('$[0].id').exists())

        when: "update user"
        def updateDto = new UserUpdateDto("Alice Updated", "alice.updated@example.com", 31)
        def updateResult = mockMvc.perform(put("/users/{id}", userId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updateDto)))

        then:
        updateResult.andExpect(status().isOk())
            .andExpect(jsonPath('$.name').value("Alice Updated"))
            .andExpect(jsonPath('$.email').value("alice.updated@example.com"))
            .andExpect(jsonPath('$.age').value(31))

        when: "delete user"
        def deleteResult = mockMvc.perform(delete("/users/{id}", userId))

        then:
        deleteResult.andExpect(status().isNoContent())

        when: "get after delete"
        def notFoundResult = mockMvc.perform(get("/users/{id}", userId))

        then:
        notFoundResult.andExpect(status().isNotFound())
    }

    def "validation errors return 400"() {
        given:
        def invalidCreate = new UserCreateDto("", "not-an-email", -1)

        when:
        def result = mockMvc.perform(post("/users")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidCreate)))

        then:
        result.andExpect(status().isBadRequest())
    }
}
