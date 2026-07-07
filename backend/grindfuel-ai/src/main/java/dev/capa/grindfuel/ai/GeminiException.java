package dev.capa.grindfuel.ai;

public class GeminiException extends RuntimeException {

    public GeminiException(String message, Throwable cause) {
        super(message, cause);
    }

    public GeminiException(String message) {
        super(message);
    }
}
