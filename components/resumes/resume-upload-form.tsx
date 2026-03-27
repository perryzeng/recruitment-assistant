"use client";

import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type ResumeUploadFormProps = {
  jobId: string;
};

type UploadItem = {
  id: string;
  name: string;
  file: File;
  typeLabel: string;
  status: "waiting" | "uploading" | "ocr" | "done" | "error";
  sizeLabel: string;
  workflowStatusLabel: string | null;
  detailHref: string | null;
  errorMessage: string | null;
};

function inferCandidateName(fileName: string) {
  return fileName
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]/g, " ")
    .trim();
}

function getTypeLabel(fileName: string) {
  const lower = fileName.toLowerCase();

  if (lower.endsWith(".pdf")) {
    return "PDF";
  }

  if (lower.endsWith(".docx") || lower.endsWith(".doc")) {
    return "Word";
  }

  return "图片";
}

function formatFileSize(size: number) {
  if (size >= 1024 * 1024) {
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }

  return `${Math.max(1, Math.round(size / 1024))} KB`;
}

export function ResumeUploadForm({ jobId }: ResumeUploadFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [items, setItems] = useState<UploadItem[]>([]);
  const [uploaderNote, setUploaderNote] = useState("");

  const completedCount = useMemo(
    () => items.filter((item) => item.status === "done").length,
    [items],
  );

  function updateItemStatus(id: string, status: UploadItem["status"]) {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, status } : item)),
    );
  }

  function handleFileSelection(fileList: FileList | null) {
    const nextItems = Array.from(fileList ?? []).map((file) => ({
      id: `${file.name}-${file.size}-${file.lastModified}`,
      name: file.name,
      file,
      typeLabel: getTypeLabel(file.name),
      status:
        getTypeLabel(file.name) === "图片"
          ? ("ocr" as const)
          : ("waiting" as const),
      sizeLabel: formatFileSize(file.size),
      workflowStatusLabel: null,
      detailHref: null,
      errorMessage: null,
    }));

    setItems(nextItems);
  }

  function setUploadOutcome(
    id: string,
    next: Partial<Pick<UploadItem, "status" | "workflowStatusLabel" | "detailHref" | "errorMessage">>,
  ) {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...next } : item)),
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (items.length === 0) {
      setError("请先选择至少一份简历");
      return;
    }

    setPending(true);
    setError(null);

    try {
      for (const item of items) {
        updateItemStatus(item.id, item.typeLabel === "图片" ? "ocr" : "uploading");
        const formData = new FormData();
        formData.append("candidateName", inferCandidateName(item.name));
        formData.append("uploaderNote", uploaderNote.trim());
        formData.append("file", item.file);

        const response = await fetch(`/api/jobs/${jobId}/resumes`, {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          const body = (await response.json().catch(() => null)) as
            | { error?: string }
            | null;
          const message = body?.error ?? "上传失败，请稍后重试";
          setUploadOutcome(item.id, {
            status: "error",
            errorMessage: message,
          });
          setError(message);
          return;
        }

        const body = (await response.json()) as {
          createdResumes?: Array<{
            id: string;
            statusLabel: string;
            detailHref: string;
          }>;
        };
        const createdResume = body.createdResumes?.[0];
        setUploadOutcome(item.id, {
          status: "done",
          workflowStatusLabel: createdResume?.statusLabel ?? "已上传",
          detailHref: createdResume?.detailHref ?? null,
          errorMessage: null,
        });
      }

      router.refresh();
    } catch {
      setError("上传失败，请稍后重试");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="upload-workbench" onSubmit={handleSubmit}>
      <label className="upload-dropzone" htmlFor="files">
        <div className="upload-drop-icon">📎</div>
        <div className="upload-drop-title">拖拽简历到此处</div>
        <div className="upload-drop-subtitle">支持多种格式，可同时上传多份</div>
        <div className="upload-format-tags">
          {["PDF", "Word", "JPG", "PNG", "OCR 自动识别"].map((tag) => (
            <span key={tag} className="upload-format-tag">
              {tag}
            </span>
          ))}
        </div>
        <span className="topbar-btn">选择文件</span>
      </label>

      <input
        id="files"
        name="files"
        type="file"
        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
        multiple
        className="visually-hidden-input"
        onChange={(event) => handleFileSelection(event.currentTarget.files)}
      />

      <section className="surface-card upload-file-list">
        <div className="surface-card-header">
          <div className="surface-card-title">已选文件</div>
          <div className="surface-card-note">{items.length} 份</div>
        </div>
        {completedCount > 0 ? (
          <div className="surface-card-note" style={{ color: "#34c759" }}>
            上传完成：已成功处理 {completedCount} 份简历
          </div>
        ) : null}
        <div className="upload-file-stack">
          {items.length === 0 ? (
            <div className="upload-empty-state">选择文件后，这里会显示上传进度与 OCR 状态。</div>
          ) : (
            items.map((item) => (
              <article key={item.id} className="upload-file-item">
                <div className="upload-file-icon">
                  {item.typeLabel === "图片" ? "🖼️" : item.typeLabel === "Word" ? "📝" : "📄"}
                </div>
                <div className="upload-file-meta">
                  <div className="upload-file-name">{item.name}</div>
                  <div className="upload-file-sub">
                    {item.typeLabel} · {item.sizeLabel}
                  </div>
                  {item.status === "ocr" ? (
                    <div className="upload-progress-row">
                      <div className="upload-progress-track">
                        <div className="upload-progress-fill" />
                      </div>
                      <span>OCR 处理中</span>
                    </div>
                  ) : null}
                  {item.status === "done" && item.workflowStatusLabel ? (
                    <div className="upload-file-sub">当前状态：{item.workflowStatusLabel}</div>
                  ) : null}
                  {item.status === "error" && item.errorMessage ? (
                    <div className="form-error">{item.errorMessage}</div>
                  ) : null}
                  {item.status === "done" && item.detailHref ? (
                    <div className="upload-file-sub">
                      <a href={item.detailHref} className="secondary-link-button">
                        查看已上传简历
                      </a>
                    </div>
                  ) : null}
                </div>
                <div className={`upload-file-status status-${item.status}`}>
                  {item.status === "waiting" ? "等待中" : null}
                  {item.status === "uploading" ? "上传中" : null}
                  {item.status === "ocr" ? "识别中" : null}
                  {item.status === "done" ? "已上传" : null}
                  {item.status === "error" ? "失败" : null}
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      <section className="surface-card upload-file-list">
        <div className="surface-card-header">
          <div className="surface-card-title">上传备注</div>
          <div className="surface-card-note">供后续跟进人快速了解候选人背景</div>
        </div>
        <div className="upload-note-field">
          <textarea
            className="job-form-textarea"
            rows={4}
            placeholder="例如：我在脉脉沟通过，候选人偏向上海机会，表达清晰，推荐优先看 AI 总结。"
            value={uploaderNote}
            onChange={(event) => setUploaderNote(event.currentTarget.value)}
          />
        </div>
      </section>

      {error ? <p className="form-error">{error}</p> : null}

      <div className="upload-actions">
        <button type="button" className="secondary-button" onClick={() => setItems([])}>
          清空
        </button>
        <button type="submit" className="topbar-btn" disabled={pending}>
          {pending ? "上传中..." : `开始上传 (${completedCount}/${items.length || 0})`}
        </button>
      </div>
    </form>
  );
}
