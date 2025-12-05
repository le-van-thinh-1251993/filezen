"use client";

import { useRef, useState, useCallback } from "react";

type UploadState = {
  progress: number;
  uploading: boolean;
  error?: string | null;
  response?: any;
};

export function useUpload() {
  const xhrRef = useRef<XMLHttpRequest | null>(null);
  const [state, setState] = useState<UploadState>({ progress: 0, uploading: false, error: null });

  const upload = useCallback((url: string, formData: FormData) => {
    return new Promise<any>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhrRef.current = xhr;
      xhr.open("POST", url, true);

      setState({ progress: 0, uploading: true, error: null });

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          const percent = Math.round((e.loaded / e.total) * 100);
          setState((s) => ({ ...s, progress: percent }));
        }
      };

      xhr.onload = () => {
        setState((s) => ({ ...s, uploading: false }));
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const data = JSON.parse(xhr.responseText);
            setState((s) => ({ ...s, response: data }));
            resolve(data);
          } catch (err) {
            setState((s) => ({ ...s, error: "Invalid server response" }));
            reject(new Error("Invalid server response"));
          }
        } else {
          let msg = "Upload failed";
          try { msg = JSON.parse(xhr.responseText).error || msg; } catch (_) {}
          setState((s) => ({ ...s, error: msg }));
          reject(new Error(msg));
        }
      };

      xhr.onerror = () => {
        setState((s) => ({ ...s, uploading: false, error: "Network error" }));
        reject(new Error("Network error"));
      };

      xhr.send(formData);
    });
  }, []);

  const abort = useCallback(() => {
    if (xhrRef.current) {
      xhrRef.current.abort();
      setState((s) => ({ ...s, uploading: false, error: "Aborted" }));
    }
  }, []);

  return {
    upload,
    abort,
    state,
  } as const;
}
