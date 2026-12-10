package com.patil.gbg.exceptions;

import com.patil.gbg.dto.ApiResponse;
import com.patil.gbg.email.exception.OtpValidationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiResponse> resourceNotFoundExceptionHandler(ResourceNotFoundException ex){
        String message=ex.getMessage();
        ApiResponse apiResponse=new ApiResponse(message, false);
        return new ResponseEntity<ApiResponse>(apiResponse, HttpStatus.NOT_FOUND);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleMethosArgsNotValidException(MethodArgumentNotValidException ex){
        Map<String, String> resp= new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach((error)->{
            String fieldName=((FieldError)error).getField();
            String message=error.getDefaultMessage();
            resp.put(fieldName, message);
        });

        return new ResponseEntity<Map<String, String>>(resp, HttpStatus.BAD_REQUEST);
    }

//    @ExceptionHandler(DuplicateResourceException.class)
//    public ResponseEntity<Map<String, String>> duplicateResourceExceptionHandler(DuplicateResourceException ex){
//
//        Map<String, String> resp= new HashMap<>();
//        resp.put("email", ex.getMessage());
//
//        return new ResponseEntity<Map<String, String>>(resp, HttpStatus.NOT_FOUND); // HttpStatus.NOT_FOUND is wrong for duplicates → Correct status: 409 CONFLICT
//    }

    //need to changes ...below is correct code ..more simplified for global not just email

    @ExceptionHandler(DuplicateResourceException.class)
    public ResponseEntity<ApiResponse> duplicateResourceExceptionHandler(
            DuplicateResourceException ex) {

        ApiResponse response = new ApiResponse(ex.getMessage(), false);
        return new ResponseEntity<>(response, HttpStatus.CONFLICT);
    }
    @ExceptionHandler(OtpValidationException.class)
    public ResponseEntity<ApiResponse> OtpValidationExceptionHandler(
            OtpValidationException ex) {

        ApiResponse response = new ApiResponse(ex.getMessage(), false);
        return new ResponseEntity<>(response, HttpStatus.CONFLICT);
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<ApiResponse> frontendException(RuntimeException exception){
        log.error("RuntimeException occurred: {}", exception.getMessage(), exception);
        ApiResponse response = new ApiResponse(exception.getMessage(), false);
        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

}
