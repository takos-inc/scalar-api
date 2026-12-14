import * as yaml from "js-yaml";
import "./styles.css";
import { SAMPLE_SPECS } from "./samples.js";

const STORAGE_KEY = "scalar-api-studio-v1";

function loadState() {
  const defaults = {
    specText: SAMPLE_SPECS.petstore.spec,
    theme: "default",
    darkMode: true,
    editorOpen: false,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...JSON.parse(raw), editorOpen: false };
  } catch {
    return defaults;
  }
}

const state = loadState();
let scalarInstance = null;

function saveState() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        specText: state.specText,
        theme: state.theme,
        darkMode: state.darkMode,
      }),
    );
  } catch {}
}

function parseSpecText(text) {
  const trimmed = text.trim();
  if (!trimmed) throw new Error("Specification is empty.");
  const parsed = trimmed.startsWith("{") ? JSON.parse(trimmed) : yaml.load(trimmed);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("OpenAPI document must be a YAML or JSON object.");
  }
  if (!parsed.openapi && !parsed.swagger) {
    throw new Error("Missing top-level 'openapi' or 'swagger' version field.");
  }
  return parsed;
}

function setStatus(message, isError = false) {
  const el = document.getElementById("spec-status");
  if (!el) return;
  el.textContent = message;
  el.classList.toggle("error", isError);
}

function mountScalar(parsedSpec) {
  const mountEl = document.getElementById("scalar-mount");
  if (!mountEl || !window.Scalar?.createApiReference) return;

  if (scalarInstance) {
    try {
      scalarInstance.destroy();
    } catch {}
    scalarInstance = null;
  }
  mountEl.innerHTML = "";

  scalarInstance = window.Scalar.createApiReference(mountEl, {
    content: parsedSpec,
    theme: state.theme,
    darkMode: state.darkMode,
    forceDarkModeState: state.darkMode ? "dark" : "light",
    withDefaultFonts: false,
    telemetry: false,
    hideClientButton: true,
    showDeveloperTools: "never",
    hideDarkModeToggle: true,
  });
}

function applySpecText(text, label = "Applied OpenAPI spec") {
  try {
    const parsed = parseSpecText(text);
    state.specText = text;
    saveState();
    mountScalar(parsed);
    const title = parsed.info?.title || "OpenAPI Document";
    const pathsCount = Object.keys(parsed.paths || {}).length;
    setStatus(`${label}: ${title} (${pathsCount} path${pathsCount === 1 ? "" : "s"})`, false);
    return true;
  } catch (err) {
    setStatus(`Parse error: ${err instanceof Error ? err.message : String(err)}`, true);
    return false;
  }
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function renderShell() {
  const root = document.getElementById("studio-root");
  root.innerHTML = `
    <header class="studio-topbar">
      <div class="studio-brand">
        <img src="./icon.svg" alt="Scalar API" />
        <div>
          <div class="studio-brand-title">Scalar API</div>
          <div class="studio-brand-sub">Offline OpenAPI Reference &amp; Interactive REST Client</div>
        </div>
      </div>

      <div class="studio-actions">
        <select id="sel-sample" class="s-ctrl" aria-label="Example spec">
          <option value="">Load example spec…</option>
          <option value="petstore">Petstore API (OpenAPI 3.1)</option>
          <option value="edgeApi">Edge Deployment API (OpenAPI 3.1)</option>
          <option value="minimal">Minimal Starter (OpenAPI 3.1)</option>
        </select>

        <select id="sel-theme" class="s-ctrl" aria-label="Scalar theme">
          <option value="default">Theme: Default</option>
          <option value="alternate">Theme: Alternate</option>
          <option value="moon">Theme: Moon</option>
          <option value="purple">Theme: Purple</option>
          <option value="solarized">Theme: Solarized</option>
          <option value="bluePlanet">Theme: Blue Planet</option>
          <option value="kepler">Theme: Kepler</option>
          <option value="deepSpace">Theme: Deep Space</option>
        </select>

        <button id="btn-mode" class="s-btn" type="button">${state.darkMode ? "Light Mode" : "Dark Mode"}</button>
        <button id="btn-toggle-editor" class="s-btn primary" type="button">Edit Spec</button>
      </div>
    </header>

    <section id="editor-drawer" class="editor-drawer" aria-label="OpenAPI specification editor">
      <div class="drawer-bar">
        <form id="url-form" class="url-loader">
          <input id="spec-url" type="url" placeholder="https://example.com/openapi.yaml (optional fetch)" aria-label="OpenAPI spec URL" />
          <button id="btn-fetch-url" class="s-btn" type="submit">Load URL</button>
        </form>
        <div class="studio-actions">
          <label class="s-btn">Upload YAML/JSON<input id="file-spec" type="file" accept=".yaml,.yml,.json" hidden /></label>
          <button id="btn-to-json" class="s-btn" type="button">Format JSON</button>
          <button id="btn-to-yaml" class="s-btn" type="button">Format YAML</button>
          <button id="btn-download" class="s-btn" type="button">Download</button>
          <button id="btn-apply" class="s-btn primary" type="button">Apply Spec</button>
        </div>
      </div>
      <textarea id="spec-editor" class="spec-textarea" spellcheck="false" placeholder="Paste OpenAPI 3.1 / 3.0 YAML or JSON here..."></textarea>
      <div id="spec-status" class="spec-status">Ready</div>
    </section>

    <main id="scalar-mount"></main>
  `;

  const drawer = document.getElementById("editor-drawer");
  const editor = document.getElementById("spec-editor");
  const selTheme = document.getElementById("sel-theme");
  const btnMode = document.getElementById("btn-mode");
  const btnToggle = document.getElementById("btn-toggle-editor");

  editor.value = state.specText;
  selTheme.value = state.theme;

  btnToggle.addEventListener("click", () => {
    state.editorOpen = !state.editorOpen;
    drawer.classList.toggle("open", state.editorOpen);
    btnToggle.textContent = state.editorOpen ? "Hide Spec Editor" : "Edit Spec";
  });

  document.getElementById("btn-apply").addEventListener("click", () => {
    applySpecText(editor.value, "Updated");
  });

  document.getElementById("sel-sample").addEventListener("change", (e) => {
    const key = e.target.value;
    if (!key || !SAMPLE_SPECS[key]) return;
    editor.value = SAMPLE_SPECS[key].spec;
    applySpecText(editor.value, `Loaded ${SAMPLE_SPECS[key].label}`);
    e.target.value = "";
  });

  selTheme.addEventListener("change", (e) => {
    state.theme = e.target.value;
    saveState();
    applySpecText(state.specText, `Theme: ${state.theme}`);
  });

  btnMode.addEventListener("click", () => {
    state.darkMode = !state.darkMode;
    btnMode.textContent = state.darkMode ? "Light Mode" : "Dark Mode";
    saveState();
    applySpecText(state.specText, state.darkMode ? "Dark mode" : "Light mode");
  });

  document.getElementById("file-spec").addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const text = await f.text();
    editor.value = text;
    applySpecText(text, `Loaded ${f.name}`);
  });

  document.getElementById("url-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const url = document.getElementById("spec-url").value.trim();
    if (!url) return;
    setStatus(`Fetching ${url}…`, false);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      editor.value = text;
      applySpecText(text, `Loaded from URL`);
    } catch (err) {
      setStatus(`Failed to load URL: ${err instanceof Error ? err.message : String(err)}`, true);
    }
  });

  document.getElementById("btn-to-json").addEventListener("click", () => {
    try {
      const parsed = parseSpecText(editor.value);
      editor.value = JSON.stringify(parsed, null, 2) + "\n";
      applySpecText(editor.value, "Formatted as JSON");
    } catch (err) {
      setStatus(`Parse error: ${err instanceof Error ? err.message : String(err)}`, true);
    }
  });

  document.getElementById("btn-to-yaml").addEventListener("click", () => {
    try {
      const parsed = parseSpecText(editor.value);
      editor.value = yaml.dump(parsed, { noRefs: true, lineWidth: 100 });
      applySpecText(editor.value, "Formatted as YAML");
    } catch (err) {
      setStatus(`Parse error: ${err instanceof Error ? err.message : String(err)}`, true);
    }
  });

  document.getElementById("btn-download").addEventListener("click", () => {
    const isJson = editor.value.trim().startsWith("{");
    downloadFile(
      isJson ? "openapi.json" : "openapi.yaml",
      editor.value,
      isJson ? "application/json;charset=utf-8" : "application/yaml;charset=utf-8",
    );
  });

  applySpecText(state.specText, "Loaded");
}

renderShell();
