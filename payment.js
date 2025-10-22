// Lấy thông tin đơn đặt sân từ localStorage
const bookingInfo = JSON.parse(localStorage.getItem('currentBooking'));

// Kiểm tra nếu không có thông tin đặt sân, chuyển về trang đặt sân
if (!bookingInfo) {
    window.location.href = 'datsan.html';
}

// Hiển thị thông tin đặt sân
function displayBookingInfo() {
    if (!bookingInfo) return;
    
    document.getElementById('booking-court').textContent = `Sân ${bookingInfo.court}`;
    
    // Định dạng ngày tháng
    const date = new Date(bookingInfo.date);
    const options = { weekday: 'long', year: 'numeric', month: 'numeric', day: 'numeric' };
    document.getElementById('booking-date').textContent = date.toLocaleDateString('vi-VN', options);
    
    document.getElementById('booking-time').textContent = bookingInfo.time;
    
    // Tính giá và hiển thị
    const price = 200000; // Giá mặc định 200k/2h
    document.getElementById('booking-price').textContent = price.toLocaleString('vi-VN') + ' VNĐ';
    document.getElementById('booking-total').textContent = price.toLocaleString('vi-VN') + ' VNĐ';
}

// Xử lý sự kiện khi nhấn nút thanh toán
document.getElementById('btnPay').addEventListener('click', function() {
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
    
    // Lấy thông tin user đang đăng nhập
    const currentUser = getCurrentUser();
    if (!currentUser) {
        alert('Vui lòng đăng nhập để tiếp tục');
        window.location.href = 'login.html?returnUrl=payment.html';
        return;
    }
    
    // Tạo đơn đặt sân
    const booking = {
        id: 'BK' + Date.now(),
        userId: currentUser.id,
        court: bookingInfo.court,
        date: bookingInfo.date,
        time: bookingInfo.time,
        status: 'pending', // pending, confirmed, cancelled, completed
        paymentMethod: paymentMethod,
        paymentStatus: paymentMethod === 'cash' ? 'pending' : 'paid',
        amount: 200000,
        createdAt: new Date().toISOString()
    };
    
    // Lưu đơn đặt sân vào localStorage
    saveBooking(booking);
    
    // Chuyển đến trang xác nhận
    window.location.href = 'booking-confirmation.html?bookingId=' + booking.id;
});

// Lưu đơn đặt sân
function saveBooking(booking) {
    let bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    bookings.push(booking);
    localStorage.setItem('bookings', JSON.stringify(bookings));
}

// Cập nhật giao diện người dùng khi đã đăng nhập
function updateUIForLoggedInUser() {
    const currentUser = getCurrentUser();
    const userMenu = document.getElementById('userMenu');
    
    if (currentUser) {
        userMenu.textContent = currentUser.name;
        userMenu.href = 'profile.html';
        
        // Thêm menu dropdown
        userMenu.insertAdjacentHTML('afterend', `
            <div class="user-dropdown">
                <a href="profile.html">Tài khoản của tôi</a>
                <a href="my-bookings.html">Đơn đặt sân</a>
                <a href="#" onclick="logout()">Đăng xuất</a>
            </div>
        `);
    } else {
        userMenu.textContent = 'Đăng nhập';
        userMenu.href = 'login.html';
    }
}

// Khởi tạo trang
document.addEventListener('DOMContentLoaded', function() {
    // Kiểm tra đăng nhập
    checkLoginStatus();
    
    // Cập nhật giao diện người dùng
    updateUIForLoggedInUser();
    
    // Hiển thị thông tin đặt sân
    displayBookingInfo();
});
