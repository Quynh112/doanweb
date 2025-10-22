// ===== QUẢN LÝ TÀI KHOẢN (LocalStorage) =====
// Trong thực tế sẽ dùng database, đây chỉ là demo

// Lấy danh sách users từ localStorage
function getUsers() {
  const users = localStorage.getItem('sportbooking_users');
  return users ? JSON.parse(users) : [];
}

// Lưu danh sách users vào localStorage
function saveUsers(users) {
  localStorage.setItem('sportbooking_users', JSON.stringify(users));
}

// Lấy user đang đăng nhập
function getCurrentUser() {
  const user = localStorage.getItem('sportbooking_current_user');
  return user ? JSON.parse(user) : null;
}

// Lưu user đang đăng nhập
function setCurrentUser(user) {
  localStorage.setItem('sportbooking_current_user', JSON.stringify(user));
}

// Đăng xuất
function logout() {
  localStorage.removeItem('sportbooking_current_user');
  window.location.href = 'index.html';
}

// Kiểm tra email đã tồn tại chưa
function isEmailExists(email) {
  const users = getUsers();
  return users.some(user => user.email.toLowerCase() === email.toLowerCase());
}

// Kiểm tra số điện thoại đã tồn tại chưa
function isPhoneExists(phone) {
  const users = getUsers();
  return users.some(user => user.phone === phone);
}

// Validate email
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Validate số điện thoại (Việt Nam: 10 số, bắt đầu bằng 0)
function isValidPhone(phone) {
  // Loại bỏ khoảng trắng và ký tự đặc biệt
  const cleanPhone = phone.replace(/[\s\-\(\)\.]/g, '');
  
  // Kiểm tra: phải là 10 số, bắt đầu bằng 0
  const phoneRegex = /^0[0-9]{9}$/;
  return phoneRegex.test(cleanPhone);
}

// Làm sạch số điện thoại (loại bỏ ký tự không phải số)
function cleanPhoneNumber(phone) {
  return phone.replace(/\D/g, '');
}

// ===== XỬ LÝ ĐĂNG KÝ =====
if (document.getElementById('registerForm')) {
  document.getElementById('registerForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const phone = document.getElementById('registerPhone').value.trim();
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    const agreeTerms = document.getElementById('agreeTerms').checked;
    
    // Validate
    if (!name || !email || !phone || !password) {
      alert('❌ Vui lòng điền đầy đủ thông tin!');
      return;
    }
    
    if (!isValidEmail(email)) {
      alert('❌ Email không hợp lệ!');
      return;
    }
    
    // Làm sạch số điện thoại
    const cleanedPhone = cleanPhoneNumber(phone);
    
    if (!isValidPhone(cleanedPhone)) {
      // Highlight ô input bị lỗi
      const phoneInput = document.getElementById('registerPhone');
      phoneInput.style.borderColor = '#ef4444';
      phoneInput.style.boxShadow = '0 0 0 4px rgba(239, 68, 68, 0.2)';
      phoneInput.focus();
      
      alert('❌ Số điện thoại không hợp lệ!\n\nSố điện thoại Việt Nam phải có 10 chữ số và bắt đầu bằng số 0.\nVí dụ: 0912345678');
      
      // Reset style sau 3 giây
      setTimeout(() => {
        phoneInput.style.borderColor = '';
        phoneInput.style.boxShadow = '';
      }, 3000);
      
      return;
    }
    
    if (password.length < 6) {
      alert('❌ Mật khẩu phải có ít nhất 6 ký tự!');
      return;
    }
    
    if (password !== confirmPassword) {
      alert('❌ Mật khẩu xác nhận không khớp!');
      return;
    }
    
    if (!agreeTerms) {
      alert('❌ Bạn phải đồng ý với điều khoản dịch vụ!');
      return;
    }
    
    // Kiểm tra email đã tồn tại
    if (isEmailExists(email)) {
      alert('❌ Email này đã được đăng ký!\nVui lòng sử dụng email khác hoặc đăng nhập.');
      return;
    }
    
    // Kiểm tra số điện thoại đã tồn tại
    if (isPhoneExists(cleanedPhone)) {
      alert('❌ Số điện thoại này đã được đăng ký!\nVui lòng sử dụng số điện thoại khác hoặc đăng nhập.');
      return;
    }
    
    // Tạo user mới
    const users = getUsers();
    const newUser = {
      id: Date.now(),
      name: name,
      email: email,
      phone: cleanedPhone, // Lưu số điện thoại đã làm sạch
      password: password, // Trong thực tế phải hash password
      createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    saveUsers(users);
    
    // Tự động đăng nhập
    const userInfo = { ...newUser };
    delete userInfo.password; // Không lưu password vào current user
    setCurrentUser(userInfo);
    
    alert('✅ Đăng ký thành công!\n\nChào mừng bạn đến với SportBooking!');
    
    // Chuyển về trang đặt sân hoặc trang chủ
    const returnUrl = sessionStorage.getItem('returnUrl') || 'index.html';
    sessionStorage.removeItem('returnUrl');
    window.location.href = returnUrl;
  });
}

// ===== XỬ LÝ ĐĂNG NHẬP =====
if (document.getElementById('loginForm')) {
  document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const identifier = document.getElementById('loginIdentifier').value.trim();
    const password = document.getElementById('loginPassword').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    if (!identifier || !password) {
      alert('❌ Vui lòng điền đầy đủ thông tin!');
      return;
    }
    
    // Làm sạch identifier nếu là số điện thoại
    const cleanedIdentifier = /^\d+$/.test(identifier) ? cleanPhoneNumber(identifier) : identifier;
    
    // Tìm user theo email hoặc số điện thoại
    const users = getUsers();
    const user = users.find(u => 
      u.email.toLowerCase() === cleanedIdentifier.toLowerCase() || 
      u.phone === cleanedIdentifier
    );
    
    if (!user) {
      alert('❌ Tài khoản không tồn tại!\n\nVui lòng kiểm tra lại email/số điện thoại hoặc đăng ký tài khoản mới.');
      return;
    }
    
    if (user.password !== password) {
      alert('❌ Mật khẩu không đúng!\n\nVui lòng thử lại.');
      return;
    }
    
    // Đăng nhập thành công
    const userInfo = { ...user };
    delete userInfo.password;
    setCurrentUser(userInfo);
    
    if (rememberMe) {
      localStorage.setItem('sportbooking_remember', 'true');
    }
    
    alert(`✅ Đăng nhập thành công!\n\nXin chào ${user.name}!`);
    
    // Chuyển về trang trước đó hoặc trang chủ
    const returnUrl = sessionStorage.getItem('returnUrl') || 'index.html';
    sessionStorage.removeItem('returnUrl');
    window.location.href = returnUrl;
  });
}

// ===== KIỂM TRA TRẠNG THÁI ĐĂNG NHẬP =====
function checkLoginStatus() {
  const currentUser = getCurrentUser();
  return currentUser !== null;
}

function requireLogin(returnUrl = null) {
  if (!checkLoginStatus()) {
    if (returnUrl) {
      sessionStorage.setItem('returnUrl', returnUrl);
    }
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

// ===== CẬP NHẬT HEADER (Hiển thị tên user nếu đã đăng nhập) =====
document.addEventListener('DOMContentLoaded', function() {
  const currentUser = getCurrentUser();
  const nav = document.querySelector('.nav');
  const loginBtn = document.getElementById('loginBtn');
  
  if (currentUser && nav) {
    // Ẩn nút đăng nhập
    if (loginBtn) {
      loginBtn.style.display = 'none';
    }
    
    // Tạo dropdown user menu
    const userMenu = document.createElement('div');
    userMenu.className = 'user-menu';
    userMenu.innerHTML = `
      <button class="user-menu-btn">
        <span class="user-avatar">👤</span>
        <span class="user-name">${currentUser.name}</span>
      </button>
      <div class="user-dropdown">
        <a href="#" onclick="event.preventDefault(); alert('Chức năng đang phát triển');">📋 Lịch đặt sân</a>
        <a href="#" onclick="event.preventDefault(); alert('Chức năng đang phát triển');">⚙️ Cài đặt</a>
        <a href="#" onclick="event.preventDefault(); logout();">🚪 Đăng xuất</a>
      </div>
    `;
    nav.appendChild(userMenu);
    
    // Toggle dropdown
    const menuBtn = userMenu.querySelector('.user-menu-btn');
    const dropdown = userMenu.querySelector('.user-dropdown');
    
    menuBtn.addEventListener('click', function() {
      dropdown.classList.toggle('show');
    });
    
    // Đóng dropdown khi click bên ngoài
    document.addEventListener('click', function(e) {
      if (!userMenu.contains(e.target)) {
        dropdown.classList.remove('show');
      }
    });
  }
});
