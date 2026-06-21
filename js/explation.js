
//非同期
document.querySelectorAll('.load-link').forEach(link => {
  link.addEventListener('click', function(e) {
    e.preventDefault();
    const url = this.getAttribute('href');

    fetch(url)
      .then(response => response.text())
      .then(html => {
        document.querySelectorAll('.article').forEach(el => el.style.display = 'none');
        document.getElementById('content-area').innerHTML = html;
        
        const backBtn = document.querySelector('#content-area .back-btn a');
        if (backBtn) {
          backBtn.addEventListener('click', function(e) {
            e.preventDefault();

            document.querySelectorAll('.article').forEach(el => el.style.display = '');

            document.getElementById('content-area').innerHTML = '';
          });
        }
      });
  });
});


document.querySelectorAll('.about_point .toggle-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.item');
    const panel = item.querySelector('.panel');
    const isOpen = panel.classList.contains('open');

    if (isOpen) {
      panel.style.maxHeight = panel.scrollHeight + 'px';
      requestAnimationFrame(() => {
        panel.style.maxHeight = '0';
      });
      panel.classList.remove('open');
      btn.classList.remove('active');
    } else {
      panel.classList.add('open');
      panel.style.maxHeight = panel.scrollHeight + 'px';
      btn.classList.add('active');
    }
  });
});