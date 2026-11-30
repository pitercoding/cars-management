package com.cars.backend.exception;

/** Thrown when someone tries to do something the shared demo account is not allowed to do. */
public class DemoAccountRestrictedException extends RuntimeException {

    public DemoAccountRestrictedException(String message) {
        super(message);
    }
}
