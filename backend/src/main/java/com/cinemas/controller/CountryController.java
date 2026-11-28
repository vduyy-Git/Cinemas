package com.cinemas.controller;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtorequest.CountryRequest;
import com.cinemas.model.Country;
import com.cinemas.service.CountryService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/countries")
@Validated
public class CountryController {
    private final CountryService service;
    public CountryController(CountryService service) { this.service=service; }
    @GetMapping public ApiResponse<List<Country>> list() { return ApiResponse.success(service.list()); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<Country> create(@Valid @RequestBody CountryRequest request) { return ApiResponse.success("Country created",service.create(request)); }
    @PutMapping("/{id}") @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<Country> update(@PathVariable Integer id,@Valid @RequestBody CountryRequest request) { return ApiResponse.success("Country updated",service.update(id,request)); }
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) @PreAuthorize("hasRole('admin')")
    public void delete(@PathVariable Integer id) { service.delete(id); }
}
