(() => {
  const dialog = document.getElementById("paper-preview");
  if (!dialog || typeof dialog.showModal !== "function") return;

  const stage = dialog.querySelector(".paper-preview-stage");
  const image = stage.querySelector("img");
  const title = dialog.querySelector("h3");
  const sizeButton = dialog.querySelector(".paper-preview-size");
  const tools = dialog.querySelector(".paper-preview-tools");
  let opener;
  let pressedBackdrop = false;

  function setActualSize(enabled) {
    stage.classList.toggle("is-actual-size", enabled);
    sizeButton.setAttribute("aria-pressed", String(enabled));
    stage.scrollTo(0, 0);
  }

  function updateSizeControl() {
    if (!dialog.open) return;
    const style = getComputedStyle(stage);
    const availableWidth = stage.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    tools.hidden = image.naturalWidth <= availableWidth;
    if (tools.hidden) setActualSize(false);
  }

  for (const link of document.querySelectorAll(".paper-preview-link")) {
    link.setAttribute("aria-haspopup", "dialog");
    link.setAttribute("aria-controls", dialog.id);
    link.addEventListener("click", event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      title.textContent = link.closest("article").querySelector("h3").textContent;
      image.alt = "Figure from " + title.textContent;
      image.src = link.href;
      setActualSize(false);
      dialog.showModal();
      updateSizeControl();
    });
  }

  sizeButton.addEventListener("click", () => setActualSize(!stage.classList.contains("is-actual-size")));
  image.addEventListener("load", updateSizeControl);
  window.addEventListener("resize", updateSizeControl);
  dialog.addEventListener("pointerdown", event => { pressedBackdrop = event.target === dialog; });
  dialog.addEventListener("click", event => {
    if (pressedBackdrop && event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (opener) opener.focus({ preventScroll: true });
  });
})();
