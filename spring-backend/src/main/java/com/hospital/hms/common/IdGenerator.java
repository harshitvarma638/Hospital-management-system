package com.hospital.hms.common;

import java.util.UUID;

public final class IdGenerator {

    private IdGenerator() {}

    public static String cuidLike() {
        return UUID.randomUUID().toString().replace("-", "");
    }

    public static String sequentialCode(String prefix, long count, int digits) {
        return prefix + String.format("%0" + digits + "d", count + 1);
    }
}
