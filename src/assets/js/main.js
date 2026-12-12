const theme = document.getElementById("theme");
const root = document.documentElement;
theme.setAttribute("aria-pressed", String(root.classList.contains("dark")));
theme.hidden = false;
theme.addEventListener("click", () => {
	const dark = root.classList.toggle("dark");
	theme.setAttribute("aria-pressed", String(dark));
	try {
		localStorage.setItem("dark_mode", String(dark));
	} catch {
		// The theme still works for the current page with storage disabled.
	}
});
