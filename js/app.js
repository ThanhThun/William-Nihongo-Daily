/* =========================================================
   BOOTSTRAP — js/app.js
   Khởi chạy ứng dụng theo kiến trúc MVC
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const rootEl = document.getElementById("appRoot");
  const model = new CurriculumModel();
  const appView = new AppView(rootEl);
  const adminView = new AdminView(rootEl);

  const appController = new AppController(model, appView);
  const adminController = new AdminController(model, adminView);
  const router = new RouterController(model, appController, adminController);

  router.init();
});
