package com.cinemas.controller;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtoresponse.PersonResponse;
import com.cinemas.dtorequest.PersonRequest;
import com.cinemas.service.PersonService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/people")
@Validated
public class PeopleController {
    private final PersonService service;
    public PeopleController(PersonService service) { this.service = service; }
    @GetMapping public ApiResponse<List<PersonResponse>> list() { return ApiResponse.success(service.list()); }
    @GetMapping("/{slug}") public ApiResponse<PersonResponse> get(@PathVariable String slug) { return ApiResponse.success(service.get(slug)); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<PersonResponse> create(@Valid @RequestBody PersonRequest request) { return ApiResponse.success("Person created", service.create(request)); }
    @PutMapping("/{id}") @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<PersonResponse> update(@PathVariable Long id, @Valid @RequestBody PersonRequest request) { return ApiResponse.success("Person updated", service.update(id, request)); }
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) @PreAuthorize("hasRole('admin')")
    public void delete(@PathVariable Long id) { service.delete(id); }
}
