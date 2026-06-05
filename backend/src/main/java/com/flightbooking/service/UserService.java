package com.flightbooking.service;

import com.flightbooking.model.User;
import com.flightbooking.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;

    @Autowired
    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /**
     * Đăng ký tài khoản email/password mới
     */
    @Transactional
    public User register(String fullName, String email, String phone, String password) {
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email này đã được đăng ký. Vui lòng dùng email khác.");
        }
        if (password == null || password.length() < 6) {
            throw new IllegalArgumentException("Mật khẩu phải có ít nhất 6 ký tự.");
        }

        User user = new User();
        user.setFullName(fullName.trim().toUpperCase());
        user.setEmail(email.trim().toLowerCase());
        user.setPhone(phone != null ? phone.trim() : null);
        user.setPassword(password); // NOTE: In production, use BCrypt hashing
        user.setProvider("LOCAL");

        return userRepository.save(user);
    }

    /**
     * Đăng nhập bằng email/password
     */
    public User login(String email, String password) {
        Optional<User> userOpt = userRepository.findByEmail(email.trim().toLowerCase());
        if (userOpt.isEmpty()) {
            throw new IllegalArgumentException("Email không tồn tại trong hệ thống.");
        }

        User user = userOpt.get();
        if (!"LOCAL".equals(user.getProvider())) {
            throw new IllegalArgumentException("Tài khoản này đăng nhập bằng Google. Vui lòng dùng nút đăng nhập Google.");
        }
        if (!password.equals(user.getPassword())) {
            throw new IllegalArgumentException("Mật khẩu không chính xác.");
        }

        return user;
    }

    /**
     * Đăng nhập / Tạo tài khoản bằng Google OAuth
     */
    @Transactional
    public User loginOrRegisterWithGoogle(String googleId, String email, String fullName) {
        // Tìm theo googleId trước
        Optional<User> byGoogleId = userRepository.findByGoogleId(googleId);
        if (byGoogleId.isPresent()) {
            return byGoogleId.get();
        }

        // Tìm theo email (có thể đã đăng ký LOCAL trước)
        Optional<User> byEmail = userRepository.findByEmail(email.trim().toLowerCase());
        if (byEmail.isPresent()) {
            User existing = byEmail.get();
            // Link Google account to existing email account
            existing.setGoogleId(googleId);
            existing.setProvider("GOOGLE");
            return userRepository.save(existing);
        }

        // Tạo mới user Google
        User user = new User();
        user.setFullName(fullName != null ? fullName.trim().toUpperCase() : email);
        user.setEmail(email.trim().toLowerCase());
        user.setGoogleId(googleId);
        user.setProvider("GOOGLE");

        return userRepository.save(user);
    }

    /**
     * Lấy thông tin user theo ID
     */
    public User getUserById(Integer id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy tài khoản với ID: " + id));
    }
}
