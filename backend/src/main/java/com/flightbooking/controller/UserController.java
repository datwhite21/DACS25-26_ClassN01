package com.flightbooking.controller;

import com.flightbooking.model.User;
import com.flightbooking.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:3000")
public class UserController {

    private final UserService userService;

    @Autowired
    public UserController(UserService userService) {
        this.userService = userService;
    }

    /**
     * POST /api/users/register — Đăng ký tài khoản email
     * Body: { fullName, email, phone, password }
     */
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> body) {
        try {
            String fullName = body.get("fullName");
            String email = body.get("email");
            String phone = body.get("phone");
            String password = body.get("password");

            if (fullName == null || email == null || password == null) {
                Map<String, String> err = new HashMap<>();
                err.put("error", "Vui lòng điền đầy đủ họ tên, email và mật khẩu.");
                return ResponseEntity.badRequest().body(err);
            }

            User user = userService.register(fullName, email, phone, password);
            return ResponseEntity.status(HttpStatus.CREATED).body(buildUserResponse(user));
        } catch (IllegalArgumentException e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", "Đã xảy ra lỗi khi đăng ký. Vui lòng thử lại.");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(err);
        }
    }

    /**
     * POST /api/users/login — Đăng nhập email/password
     * Body: { email, password }
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        try {
            String email = body.get("email");
            String password = body.get("password");

            if (email == null || password == null) {
                Map<String, String> err = new HashMap<>();
                err.put("error", "Vui lòng nhập email và mật khẩu.");
                return ResponseEntity.badRequest().body(err);
            }

            User user = userService.login(email, password);
            return ResponseEntity.ok(buildUserResponse(user));
        } catch (IllegalArgumentException e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(err);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", "Đăng nhập thất bại. Vui lòng thử lại.");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(err);
        }
    }

    /**
     * POST /api/users/google-login — Đăng nhập bằng Google OAuth
     * Body: { googleId, email, fullName }
     * Frontend sẽ gửi thông tin lấy từ Google credential response
     */
    @PostMapping("/google-login")
    public ResponseEntity<?> googleLogin(@RequestBody Map<String, String> body) {
        try {
            String googleId = body.get("googleId");
            String email = body.get("email");
            String fullName = body.get("fullName");

            if (googleId == null || email == null) {
                Map<String, String> err = new HashMap<>();
                err.put("error", "Thông tin Google không hợp lệ.");
                return ResponseEntity.badRequest().body(err);
            }

            User user = userService.loginOrRegisterWithGoogle(googleId, email, fullName);
            return ResponseEntity.ok(buildUserResponse(user));
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", "Đăng nhập Google thất bại: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(err);
        }
    }

    /**
     * GET /api/users/{id} — Lấy thông tin user
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Integer id) {
        try {
            User user = userService.getUserById(id);
            return ResponseEntity.ok(buildUserResponse(user));
        } catch (IllegalArgumentException e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(err);
        }
    }

    // Build safe user response (exclude password)
    private Map<String, Object> buildUserResponse(User user) {
        Map<String, Object> res = new HashMap<>();
        res.put("id", user.getId());
        res.put("fullName", user.getFullName());
        res.put("email", user.getEmail());
        res.put("phone", user.getPhone());
        res.put("provider", user.getProvider());
        res.put("createdAt", user.getCreatedAt());
        return res;
    }
}
