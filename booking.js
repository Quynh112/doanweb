// Trạng thái đặt sân
let selectedDate = null;
let selectedTime = null;
let selectedCourt = null;

// Format: { 'YYYY-MM-DD': { 'HH:MM-HH:MM': [court_numbers] } }
const bookedCourts = {};

// Hàm hiển thị toast notification
function showToast(title, message, type = "error") {
  const oldToast = document.querySelector(".toast-notification");
  if (oldToast) {
    oldToast.remove();
  }

  const icons = {
    error: "❌",
    success: "✅",
    warning: "⚠️",
    info: "ℹ️",
  };
  const toast = document.createElement("div");
  toast.className = `toast-notification ${type}`;
  toast.innerHTML = `
    <div class="toast-icon">${icons[type]}</div>
    <div class="toast-content">
      <div class="toast-title">${title}</div>
      <div class="toast-message">${message}</div>
    </div>
    <button class="toast-close" onclick="this.parentElement.remove()">×</button>
  `;

  document.body.appendChild(toast);

  // Tự động ẩn sau 5 giây
  setTimeout(() => {
    if (toast.parentElement) {
      toast.style.animation = "slideOutRight 0.3s ease-out";
      setTimeout(() => toast.remove(), 300);
    }
  }, 5000);
}

// Tạo lịch 7 ngày tiếp theo
function generateDateGrid() {
  const dateGrid = document.getElementById("dateGrid");
  dateGrid.innerHTML = "";

  const today = new Date();
  const weekdays = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);

    const dateStr = date.toISOString().split("T")[0];
    const dayOfWeek = weekdays[date.getDay()];
    const dayOfMonth = date.getDate();
    const month = date.getMonth() + 1;

    const dateItem = document.createElement("div");
    dateItem.className = "date-item";
    dateItem.dataset.date = dateStr;

    dateItem.innerHTML = `
      <div class="date-weekday">${dayOfWeek}</div>
      <div class="date-day">${dayOfMonth}</div>
      <div class="date-month">Th${month}</div>
    `;

    dateItem.addEventListener("click", () => selectDate(dateStr, dateItem));
    dateGrid.appendChild(dateItem);
  }
}

// Chọn ngày
function selectDate(dateStr, element) {
  // Bỏ chọn ngày cũ
  document.querySelectorAll(".date-item").forEach((item) => {
    item.classList.remove("selected");
  });

  // Chọn ngày mới
  element.classList.add("selected");
  selectedDate = dateStr;

  // Reset time và court
  selectedTime = null;
  selectedCourt = null;
  document.querySelectorAll(".time-slot").forEach((slot) => {
    slot.classList.remove("selected");
  });

  updateCourtsDisplay();
  hideSummary();
}

// Chọn khung giờ
document.addEventListener("DOMContentLoaded", () => {
  const timeSlots = document.querySelectorAll(".time-slot");

  timeSlots.forEach((slot) => {
    slot.addEventListener("click", () => {
      if (!selectedDate) {
        showToast(
          "Chưa chọn ngày",
          "Vui lòng chọn ngày trước khi chọn khung giờ!",
          "warning"
        );
        return;
      }

      // Bỏ chọn khung giờ cũ
      timeSlots.forEach((s) => s.classList.remove("selected"));

      // Chọn khung giờ mới
      slot.classList.add("selected");
      selectedTime = slot.dataset.time;

      // Reset court
      selectedCourt = null;

      updateCourtsDisplay();
      hideSummary();
    });
  });

  // Khởi tạo lịch
  generateDateGrid();

  // Xử lý click vào sân
  const courtItems = document.querySelectorAll(".court-item");
  courtItems.forEach((court) => {
    court.addEventListener("click", () => {
      if (!selectedDate || !selectedTime) {
        showToast(
          "Chưa chọn đủ thông tin",
          "Vui lòng chọn ngày và khung giờ trước khi chọn sân!",
          "warning"
        );
        return;
      }

      if (court.classList.contains("booked")) {
        showToast(
          "Sân đã được đặt",
          "Sân này đã có người đặt. Vui lòng chọn sân khác!",
          "error"
        );
        return;
      }

      // Bỏ chọn sân cũ
      courtItems.forEach((c) => c.classList.remove("selected"));

      // Chọn sân mới
      court.classList.add("selected");
      selectedCourt = parseInt(court.dataset.court);

      showSummary();
    });
  });
});

// Cập nhật hiển thị trạng thái các sân
function updateCourtsDisplay() {
  const courtItems = document.querySelectorAll(".court-item");

  courtItems.forEach((court) => {
    const courtNumber = parseInt(court.dataset.court);

    // Reset classes
    court.classList.remove("available", "booked", "selected");

    if (selectedDate && selectedTime) {
      // Kiểm tra sân đã được đặt chưa
      const isBooked =
        bookedCourts[selectedDate]?.[selectedTime]?.includes(courtNumber);

      if (isBooked) {
        court.classList.add("booked");
        court.querySelector(".court-status").textContent = "Đã đặt";
      } else {
        court.classList.add("available");
        court.querySelector(".court-status").textContent = "Còn trống";
      }
    } else {
      court.querySelector(".court-status").textContent = "Chọn ngày & giờ";
    }
  });
}

// Hiển thị thông tin đặt sân
function showSummary() {
  const summary = document.getElementById("bookingSummary");

  // Format ngày
  const date = new Date(selectedDate);
  const dateStr = `${date.getDate()}/${
    date.getMonth() + 1
  }/${date.getFullYear()}`;

  document.getElementById("summaryDate").textContent = dateStr;
  document.getElementById("summaryTime").textContent = selectedTime;
  document.getElementById("summaryCourt").textContent = `Sân ${selectedCourt}`;

  summary.style.display = "block";
  summary.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// Ẩn thông tin đặt sân
function hideSummary() {
  document.getElementById("bookingSummary").style.display = "none";
}

// Lưu thông tin đặt sân tạm thời
function saveTemporaryBooking() {
  const bookingInfo = {
    court: selectedCourt,
    date: selectedDate,
    time: selectedTime,
    customerName: document.getElementById("customerName").value.trim(),
    customerPhone: document.getElementById("customerPhone").value.trim(),
    timestamp: new Date().toISOString()
  };
  localStorage.setItem('currentBooking', JSON.stringify(bookingInfo));
}

// Xác nhận đặt sân
function confirmBooking() {
  // Kiểm tra thông tin trước
  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();

  if (!name || !phone) {
    showToast(
      "Thiếu thông tin",
      "Vui lòng điền đầy đủ họ tên và số điện thoại!",
      "warning"
    );
    return;
  }

  // Validate số điện thoại: 10 số, bắt đầu bằng 0
  const phoneRegex = /^0[0-9]{9}$/;
  if (!phoneRegex.test(phone)) {
    // Highlight ô input bị lỗi
    const phoneInput = document.getElementById("customerPhone");
    phoneInput.style.borderColor = "#ef4444";
    phoneInput.style.boxShadow = "0 0 0 4px rgba(239, 68, 68, 0.2)";
    phoneInput.focus();

    showToast(
      "Số điện thoại không hợp lệ",
      "Vui lòng nhập đúng định dạng số điện thoại Việt Nam (10 số, bắt đầu bằng 0)",
      "error"
    );

    // Reset style sau 5 giây
    setTimeout(() => {
      phoneInput.style.borderColor = "";
      phoneInput.style.boxShadow = "";
    }, 5000);

    return;
  }

  // Kiểm tra đăng nhập
  const currentUser = JSON.parse(localStorage.getItem("sportbooking_current_user"));
  if (!currentUser) {
    // Lưu thông tin đặt sân tạm thời
    saveTemporaryBooking();
    
    // Lưu URL hiện tại để quay lại sau khi đăng nhập
    sessionStorage.setItem("returnUrl", window.location.href);
    
    // Chuyển đến trang đăng nhập với thông báo
    if (confirm("Bạn cần đăng nhập để tiếp tục đặt sân. Bấm OK để chuyển đến trang đăng nhập.")) {
      window.location.href = "login.html";
    }
    return;
  }

  // Kiểm tra xem sân đã được đặt chưa
  if (bookedCourts[selectedDate] && bookedCourts[selectedDate][selectedTime] && 
      bookedCourts[selectedDate][selectedTime].includes(selectedCourt)) {
    showToast(
      "Sân đã được đặt",
      "Rất tiếc, sân đã được đặt trong khung giờ này. Vui lòng chọn khung giờ khác.",
      "error"
    );
    return;
  }

  // Lưu thông tin đặt sân tạm thời
  saveTemporaryBooking();
  
  // Chuyển đến trang thanh toán
  window.location.href = "payment.html";
}
