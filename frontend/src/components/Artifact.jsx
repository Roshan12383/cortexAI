import { Code2, Copy, PanelRightClose, PanelRightOpen, Eye, Check, X } from "lucide-react"
import { useState } from "react"
import { useSelector } from "react-redux"
import { AnimatePresence, motion } from "motion/react"
import Editor from '@monaco-editor/react';

const FOOD_IMAGES = [
    "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80",
]

const isFoodRequest = (text = "") =>
    /food|cart|restaurant|burger|pizza|delivery|meal|dish|cafe|biryani|snack|menu/i.test(text)

const repairImages = (text = "", prompt = "") => {
    const food = isFoodRequest(prompt)
    let index = 0
    const next = () => FOOD_IMAGES[index++ % FOOD_IMAGES.length]
    const broken = (src = "") => {
        if (!/^https?:\/\//i.test(src)) return true
        if (/placeholder|source\.unsplash|picsum|placehold|example\.com/i.test(src)) return true
        if (food && !FOOD_IMAGES.some((url) => src.startsWith(url.split("?")[0]))) return true
        return false
    }

    return (text || "").replace(/<img\b[^>]*>/gi, (tag) => {
        let clean = tag.replace(/\sloading\s*=\s*["'][^"']*["']/gi, "")
        const srcMatch = clean.match(/src\s*=\s*["']([^"']*)["']/i)
        if (!srcMatch || broken(srcMatch[1])) {
            const url = next()
            clean = srcMatch
                ? clean.replace(/src\s*=\s*["'][^"']*["']/i, `src="${url}"`)
                : clean.replace(/<img/i, `<img src="${url}"`)
        }
        return clean
    }).replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (match, quote, src) => {
        if (!/\.(png|jpe?g|webp|gif|svg)|unsplash|image|photo|placeholder/i.test(src)) return match
        if (!broken(src)) return match
        const q = quote || '"'
        return `url(${q}${next()}${q})`
    })
}

const detectLanguage = (fileName = "") => {
    const name = fileName.toLowerCase()
    if (name.endsWith(".html")) return "html";
    if (name.endsWith(".css")) return "css";
    if (name.endsWith(".js") || name.endsWith(".jsx")) return "javascript";
    if (name.endsWith(".ts") || name.endsWith(".tsx")) return "typescript";
    if (name.endsWith(".json")) return "json";
    if (name.endsWith(".py")) return "python";
    if (name.endsWith(".java")) return "java";
    if (name.endsWith(".cpp")) return "cpp";
    if (name.endsWith(".c")) return "c";
    return "plaintext";
}

const buildPreviewDoc = (htmlContent = "", cssContent = "", jsContent = "") => {
    if (/<html\b/i.test(htmlContent)) {
        let doc = htmlContent;
        if (cssContent.trim()) {
            if (/<\/head>/i.test(doc)) {
                doc = doc.replace(/<\/head>/i, `<style>\n${cssContent}\n</style>\n</head>`);
            } else {
                doc = `<style>\n${cssContent}\n</style>\n` + doc;
            }
        }
        if (jsContent.trim()) {
            if (/<\/body>/i.test(doc)) {
                doc = doc.replace(/<\/body>/i, `<script>\n${jsContent}\n</script>\n</body>`);
            } else {
                doc = doc + `\n<script>\n${jsContent}\n</script>`;
            }
        }
        return doc;
    }

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        ${cssContent}
    </style>
</head>
<body>
    ${htmlContent}
    <script>
        ${jsContent}
    </script>
</body>
</html>`;
}

// Extracted outside Artifact to prevent remounting on every render
const PanelContent = ({
    artifact,
    file,
    activeFile,
    setActiveFile,
    tab,
    setTab,
    canPreview,
    previewDoc,
    collapsed,
    setCollapsed,
    copied,
    onCopy,
    onClose,
}) => {
    const isMobile = Boolean(onClose);
    const showCollapsed = collapsed && !isMobile;

    if (showCollapsed) {
        return (
            <div className="flex h-full border border-white/[0.06] bg-[#0d0f14] flex-col items-center py-4 gap-3 shrink-0">
                <button
                    className="flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 
                    hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent 
                    border-none cursor-pointer shrink-0"
                    onClick={() => setCollapsed(false)}
                    aria-label="Expand panel"
                >
                    <PanelRightOpen size={16} />
                </button>

                <div className="flex items-center gap-2 flex-1 min-w-0">
                    <div
                        className="text-[10px] font-medium text-slate-600 tracking-widest uppercase whitespace-nowrap"
                        style={{
                            writingMode: "vertical-lr",
                            transform: "rotate(180deg)",
                        }}
                    >
                        {artifact?.title}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full bg-[#0d0f14]">
            <div className="h-14 px-4 border-b border-white/[0.06] flex items-center gap-3">
                <button
                    className="flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 
                    hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent 
                    border-none cursor-pointer shrink-0"
                    onClick={onClose ?? (() => setCollapsed(true))}
                    aria-label="Close panel"
                >
                    {onClose ? <X size={16} /> : <PanelRightClose size={16} />}
                </button>

                <div className="flex items-center gap-2 flex-1 min-w-0">
                    <div className="flex items-center justify-center w-6 h-6 rounded-md bg-indigo-500/10 border 
                       border-indigo-500/20 shrink-0">
                        <Code2 className="text-indigo-400" size={14} />
                    </div>

                    <div className="text-[13px] font-medium text-slate-200 truncate">
                        {artifact?.title}
                    </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                    <button
                        onClick={onCopy}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium text-slate-400
                        hover:text-slate-200 hover:bg-white/[0.05] rounded-lg transition-colors duration-150 bg-transparent 
                        border-none cursor-pointer"
                        aria-label="Copy code"
                    >
                        {copied ? <Check size={15} /> : <Copy size={15} />}
                    </button>
                </div>

                {canPreview && (
                    <div className="flex items-center gap-1 bg-white/[0.04] border border-white/[0.06] p-1 rounded-lg shrink-0">
                        <button
                            onClick={() => setTab("code")}
                            className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors duration-150 ${
                                tab === "code"
                                    ? "bg-indigo-500 text-white"
                                    : "text-slate-500 hover:text-slate-200"
                            }`}
                        >
                            <Code2 size={11} /> Code
                        </button>

                        <button
                            onClick={() => setTab("preview")}
                            className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors duration-150 ${
                                tab === "preview"
                                    ? "bg-indigo-500 text-white"
                                    : "text-slate-500 hover:text-slate-200"
                            }`}
                        >
                            <Eye size={11} /> Preview
                        </button>
                    </div>
                )}
            </div>

            {tab === "code" && (
                <div className="h-auto flex border-b border-white/[0.06] overflow-x-auto [scrollbar-width:none] 
                    [&::-webkit-scrollbar]:hidden shrink-0">
                    {artifact?.files?.map((f, index) => (
                        <button
                            key={f?.name || index}
                            onClick={() => setActiveFile(index)}
                            className={`px-4 py-2.5 text-[11px] font-medium whitespace-nowrap transition-colors duration-150 border-r 
                                border-white/[0.05] relative cursor-pointer bg-transparent ${
                                    activeFile === index
                                        ? "text-indigo-400"
                                        : "text-slate-500 hover:text-slate-300"
                                }`}
                        >
                            {f?.name}

                            {activeFile === index && (
                                <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-indigo-500 rounded-t-full" />
                            )}
                        </button>
                    ))}
                </div>
            )}

            <div className="flex-1 overflow-hidden">
                {tab === "preview" && canPreview ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5 }}
                        className="w-full h-full"
                    >
                        <iframe
                            title="preview"
                            srcDoc={previewDoc}
                            sandbox="allow-scripts allow-same-origin"
                            className="w-full h-full bg-white border-0"
                        />
                    </motion.div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5 }}
                        className="w-full h-full"
                    >
                        <Editor
                            theme="vs-dark"
                            language={detectLanguage(file?.name)}
                            value={file?.content || ""}
                            options={{
                                readOnly: true,
                                minimap: { enabled: false },
                                fontSize: 13,
                                wordWrap: "on",
                                automaticLayout: true,
                                scrollBeyondLastLine: false,
                                padding: { top: 16 },
                                lineNumbers: "on",
                                renderLineHighlight: "none",
                            }}
                        />
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export const Artifact = () => {
    const [collapsed, setCollapsed] = useState(false);
    const { artifacts } = useSelector((state) => state.message);
    const [tab, setTab] = useState("code");
    const [activeFile, setActiveFile] = useState(0);
    const [copied, setCopied] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const currentArtifact = artifacts?.[0];
    const currentArtifactId = currentArtifact?.id;
    const [prevArtifactId, setPrevArtifactId] = useState(currentArtifactId);

    const files = currentArtifact?.files || [];
    const htmlFile = files.find(
        (f) =>
            f.name?.toLowerCase() === "index.html" ||
            f.name?.toLowerCase().endsWith(".html")
    );

    // Sync state during render when artifact changes (avoids cascading effect renders)
    if (currentArtifactId !== prevArtifactId) {
        setPrevArtifactId(currentArtifactId);
        setActiveFile(0);
        setTab(htmlFile ? "preview" : "code");
    }

    if (!artifacts || artifacts.length === 0) return null;

    const fileIndex = activeFile < files.length ? activeFile : 0;
    const file = files[fileIndex];

    const cssFile = files.find(
        (f) =>
            f.name?.toLowerCase() === "style.css" ||
            f.name?.toLowerCase().endsWith(".css")
    );
    const jsFile = files.find(
        (f) =>
            f.name?.toLowerCase() === "script.js" ||
            f.name?.toLowerCase().endsWith(".js")
    );

    const canPreview = Boolean(htmlFile);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(file?.content || "");
            setCopied(true);
            setTimeout(() => {
                setCopied(false);
            }, 2000);
        } catch (error) {
            console.error("Failed to copy code: ", error);
        }
    };

    const previewSource = currentArtifact?.title || "";
    const htmlContent = repairImages(htmlFile?.content || "", previewSource);
    const previewCss = repairImages(cssFile?.content || "", previewSource);
    const previewJs = repairImages(jsFile?.content || "", previewSource);

    const previewDoc = buildPreviewDoc(htmlContent, previewCss, previewJs);

    return (
        <>
            {/* Mobile View Code Button - positioned in header area to avoid blocking chat/input */}
            <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden fixed top-3 right-4 z-40 flex items-center gap-1.5 px-3 py-1.5 rounded-lg 
                bg-indigo-600 hover:bg-indigo-500 text-white text-[12px] font-medium shadow-md shadow-indigo-500/20
                border border-indigo-400/30 cursor-pointer transition-colors duration-150"
                aria-label="View generated code"
            >
                <Code2 size={13} />
                <span>View Code</span>
            </button>

            {/* Mobile Slide-over Drawer */}
            <AnimatePresence>
                {mobileOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => setMobileOpen(false)}
                            className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
                        />

                        <motion.div
                            initial={{ x: "100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "100%" }}
                            transition={{ duration: 0.25, ease: "easeInOut" }}
                            className="lg:hidden fixed inset-y-0 right-0 z-50 w-full sm:w-[420px] max-w-[100vw] border-l 
                            border-white/[0.06] overflow-hidden bg-[#0d0f14] shadow-2xl"
                        >
                            <PanelContent
                                artifact={currentArtifact}
                                file={file}
                                activeFile={fileIndex}
                                setActiveFile={setActiveFile}
                                tab={tab}
                                setTab={setTab}
                                canPreview={canPreview}
                                previewDoc={previewDoc}
                                collapsed={collapsed}
                                setCollapsed={setCollapsed}
                                copied={copied}
                                onCopy={handleCopy}
                                onClose={() => setMobileOpen(false)}
                            />
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Desktop Panel: hidden on mobile (< 1024px), flex on desktop */}
            <motion.div
                initial={{ width: 400 }}
                animate={{ width: collapsed ? 48 : 400 }}
                transition={{
                    duration: 0.25,
                    ease: "easeInOut",
                }}
                className="hidden lg:flex h-full border-l flex-col overflow-hidden shrink-0 border-white/[0.06]"
            >
                <PanelContent
                    artifact={currentArtifact}
                    file={file}
                    activeFile={fileIndex}
                    setActiveFile={setActiveFile}
                    tab={tab}
                    setTab={setTab}
                    canPreview={canPreview}
                    previewDoc={previewDoc}
                    collapsed={collapsed}
                    setCollapsed={setCollapsed}
                    copied={copied}
                    onCopy={handleCopy}
                />
            </motion.div>
        </>
    );
};
