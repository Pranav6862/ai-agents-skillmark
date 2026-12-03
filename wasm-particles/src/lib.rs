//! Particle position math for the SKILLMARK intro.
//!
//! Compiled to wasm32-unknown-unknown (no_std). JS places scatter, targets,
//! seeds, and positions into WASM linear memory at fixed offsets; this
//! function writes positions in-place — Three.js reads the same buffer.
//!
//! Memory layout (f32 elements from offset 0):
//!   [0, count*3)         scatter
//!   [count*3, count*6)   targets
//!   [count*6, count*7)   seeds
//!   [count*7, count*10)  positions (output)

#![no_std]

use core::panic::PanicInfo;

#[panic_handler]
fn panic(_: &PanicInfo) -> ! {
    unsafe { core::arch::wasm32::unreachable() }
}

/// Compute one frame of particle positions.
///
/// `base` is the byte offset in WASM memory where data starts (always 0
/// from JS). `count` is the particle count. `e` is eased convergence
/// progress (0–1). `time` is elapsed time in seconds.
#[no_mangle]
#[allow(invalid_null_arguments)]
pub extern "C" fn compute_positions(base: i32, count: i32, e: f32, time: f32) {
    let count = count as usize;
    let base_elem = (base as usize) / 4; // byte offset → f32 element offset

    unsafe {
        let ptr = base as *mut f32;

        for i in 0..count {
            let si = i * 3;
            let seed = *ptr.add(base_elem + count * 6 + i);

            // lerp(a, b, t) = a + (b − a) · t  — matches THREE.MathUtils.lerp
            let sx = *ptr.add(base_elem + si);
            let tx = *ptr.add(base_elem + count * 3 + si);
            *ptr.add(base_elem + count * 7 + si) =
                sx + (tx - sx) * e + libm::sinf(time * 0.20 + seed) * 0.03;

            let sy = *ptr.add(base_elem + si + 1);
            let ty = *ptr.add(base_elem + count * 3 + si + 1);
            *ptr.add(base_elem + count * 7 + si + 1) =
                sy + (ty - sy) * e + libm::sinf(time * 0.35 + seed) * 0.055;

            let sz = *ptr.add(base_elem + si + 2);
            let tz = *ptr.add(base_elem + count * 3 + si + 2);
            *ptr.add(base_elem + count * 7 + si + 2) =
                sz + (tz - sz) * e + libm::cosf(time * 0.25 + seed) * 0.03;
        }
    }
}
