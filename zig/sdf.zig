const std = @import("std");

fn clamp01(value: f32) f32 {
    return std.math.clamp(value, 0.0, 1.0);
}

pub export fn sdCircle(px: f32, py: f32, radius: f32) f32 {
    return @sqrt((px * px) + (py * py)) - radius;
}

pub export fn sdRoundedBox(px: f32, py: f32, half_width: f32, half_height: f32, radius: f32) f32 {
    const qx = @abs(px) - half_width;
    const qy = @abs(py) - half_height;
    const outer = @sqrt(@max(qx, 0.0) * @max(qx, 0.0) + @max(qy, 0.0) * @max(qy, 0.0));
    const inner = @min(@max(qx, qy), 0.0);
    return outer + inner - radius;
}

pub export fn smoothUnion(d1: f32, d2: f32, k: f32) f32 {
    const blend = clamp01(0.5 + (0.5 * (d2 - d1) / k));
    return std.math.lerp(d2, d1, blend) - (k * blend * (1.0 - blend));
}

pub export fn normalizedPulse(time: f32, speed: f32, phase: f32) f32 {
    return 0.5 + (0.5 * @sin((time * speed) + phase));
}

pub export fn easeOut(value: f32) f32 {
    const x = clamp01(value);
    return 1.0 - ((1.0 - x) * (1.0 - x) * (1.0 - x));
}

pub export fn saturate(value: f32) f32 {
    return clamp01(value);
}
