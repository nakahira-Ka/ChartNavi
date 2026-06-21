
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
