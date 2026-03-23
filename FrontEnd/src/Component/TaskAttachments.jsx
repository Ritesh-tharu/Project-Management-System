import React, { useState } from "react";
import axios from "axios";
import {
  Paperclip,
  X,
  Download,
  Image,
  FileText,
  File,
  Archive,
  Trash2,
  Upload,
  Share2,
  Users,
} from "lucide-react";
import "./TaskAttachments.css";

const TaskAttachments = ({ taskId, attachments, onUpdate, onShare }) => {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedAttachment, setSelectedAttachment] = useState(null);

  const token = localStorage.getItem("token");

  const getFileIcon = (mimeType) => {
    if (mimeType?.startsWith("image/")) return <Image size={20} />;
    if (mimeType?.includes("pdf")) return <FileText size={20} />;
    if (mimeType?.includes("zip") || mimeType?.includes("rar"))
      return <Archive size={20} />;
    if (mimeType?.includes("word") || mimeType?.includes("document"))
      return <FileText size={20} />;
    return <File size={20} />;
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const formData = new FormData();
    files.forEach((file) => {
      formData.append("attachments", file);
    });

    setUploading(true);
    setUploadProgress(0);

    try {
      const res = await axios.post(
        `http://localhost:5000/api/uploads/task/${taskId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total,
            );
            setUploadProgress(percentCompleted);
          },
        },
      );

      onUpdate([...(attachments || []), ...res.data.attachments]);
    } catch (error) {
      console.error("Error uploading files:", error);
      alert("Failed to upload files");
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDelete = async (attachmentId) => {
    if (!window.confirm("Delete this attachment?")) return;

    try {
      await axios.delete(
        `http://localhost:5000/api/uploads/task/${taskId}/${attachmentId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      onUpdate(attachments.filter((a) => a._id !== attachmentId));
    } catch (error) {
      console.error("Error deleting attachment:", error);
      alert("Failed to delete attachment");
    }
  };

  const handleDownload = async (attachment) => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/uploads/task/${taskId}/${attachment._id}/download`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: "blob",
        },
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", attachment.originalName);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Error downloading file:", error);
      alert("Failed to download file");
    }
  };

  const handleShare = (attachment) => {
    setSelectedAttachment(attachment);
    setShowShareModal(true);
  };

  return (
    <div className="attachments-container">
      <div className="attachments-header">
        <h4>
          <Paperclip size={16} />
          Attachments ({attachments?.length || 0})
        </h4>
        <div className="attachment-actions">
          <div className="upload-btn-wrapper">
            <label htmlFor="file-upload" className="btn-secondary">
              <Upload size={14} />
              Upload Files
            </label>
            <input
              id="file-upload"
              type="file"
              multiple
              onChange={handleFileUpload}
              disabled={uploading}
              style={{ display: "none" }}
            />
          </div>
        </div>
      </div>

      {uploading && (
        <div className="upload-progress">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
          <span>{uploadProgress}%</span>
        </div>
      )}

      <div className="attachments-list">
        {attachments?.map((attachment) => (
          <div key={attachment._id} className="attachment-item">
            <div className="attachment-icon">
              {getFileIcon(attachment.mimeType)}
            </div>
            <div className="attachment-info">
              <div className="attachment-name">{attachment.originalName}</div>
              <div className="attachment-meta">
                <span>{formatFileSize(attachment.size)}</span>
                <span>
                  Uploaded by {attachment.uploadedBy?.name || "Unknown"} •{" "}
                  {new Date(attachment.uploadedAt).toLocaleDateString()}
                </span>
              </div>
            </div>
            <div className="attachment-actions">
              <button
                className="icon-btn"
                onClick={() => handleShare(attachment)}
                title="Share"
              >
                <Share2 size={14} />
              </button>
              <button
                className="icon-btn"
                onClick={() => handleDownload(attachment)}
                title="Download"
              >
                <Download size={14} />
              </button>
              <button
                className="icon-btn delete"
                onClick={() => handleDelete(attachment._id)}
                title="Delete"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}

        {(!attachments || attachments.length === 0) && (
          <div className="no-attachments">
            <Paperclip size={24} />
            <p>No attachments yet</p>
            <p className="no-attachments-sub">
              Upload files to share with your team
            </p>
          </div>
        )}
      </div>

      {/* Share Modal */}
      {showShareModal && selectedAttachment && (
        <div className="modal-overlay" onClick={() => setShowShareModal(false)}>
          <div className="share-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Share Attachment</h3>
            <p className="share-file-name">{selectedAttachment.originalName}</p>

            <div className="share-options">
              <div className="share-option">
                <input
                  type="radio"
                  id="view"
                  name="share-permission"
                  defaultChecked
                />
                <label htmlFor="view">Can view</label>
              </div>
              <div className="share-option">
                <input type="radio" id="edit" name="share-permission" />
                <label htmlFor="edit">Can edit</label>
              </div>
            </div>

            <div className="share-link">
              <input
                type="text"
                readOnly
                value={`${window.location.origin}/share/${selectedAttachment._id}`}
              />
              <button className="btn-secondary">Copy</button>
            </div>

            <div className="share-with-team">
              <h4>Share with team members</h4>
              <div className="team-share-list">
                {/* This would be populated with team members */}
                <div className="team-share-item">
                  <input type="checkbox" />
                  <span>John Doe</span>
                </div>
                <div className="team-share-item">
                  <input type="checkbox" />
                  <span>Jane Smith</span>
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button
                className="btn-secondary"
                onClick={() => setShowShareModal(false)}
              >
                Cancel
              </button>
              <button className="btn-primary">
                <Share2 size={16} />
                Share
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskAttachments;
