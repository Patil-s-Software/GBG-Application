package com.patil.gbg.exceptions;

public class DuplicateResourceException extends RuntimeException {

    private String type;
    private String value;

    public DuplicateResourceException(String type, String value){

        super(String.format("%s is already exist : %s " , type, value));

        this.type = type;
        this.value = value;
    }

}
