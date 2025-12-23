"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle2, XCircle, Info } from "lucide-react";

type AlertType = "success" | "error" | "info" | "warning";

interface AlertModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  message: string;
  type?: AlertType;
}

export function AlertModal({
  open,
  onOpenChange,
  title,
  message,
  type = "info",
}: AlertModalProps) {
  const getIcon = () => {
    switch (type) {
      case "success":
        return <CheckCircle2 className="h-6 w-6 text-green-600" />;
      case "error":
        return <XCircle className="h-6 w-6 text-red-600" />;
      case "warning":
        return <AlertCircle className="h-6 w-6 text-yellow-600" />;
      default:
        return <Info className="h-6 w-6 text-blue-600" />;
    }
  };

  const getTitle = () => {
    if (title) return title;
    switch (type) {
      case "success":
        return "Success";
      case "error":
        return "Error";
      case "warning":
        return "Warning";
      default:
        return "Information";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <div className="flex items-center gap-3">
            {getIcon()}
            <DialogTitle>{getTitle()}</DialogTitle>
          </div>
          <DialogDescription className="pt-2 text-base text-foreground">
            {message}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>OK</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Hook để sử dụng alert modal dễ dàng
let alertModalState: {
  open: boolean;
  title?: string;
  message: string;
  type: AlertType;
  onClose?: () => void;
} = {
  open: false,
  message: "",
  type: "info",
};

let alertModalListeners: Array<() => void> = [];

export function useAlertModal() {
  const [state, setState] = useState(alertModalState);

  useEffect(() => {
    const listener = () => {
      setState({ ...alertModalState });
    };
    alertModalListeners.push(listener);
    return () => {
      alertModalListeners = alertModalListeners.filter((l) => l !== listener);
    };
  }, []);

  const showAlert = (
    message: string,
    type: AlertType = "info",
    title?: string
  ) => {
    alertModalState = {
      open: true,
      message,
      type,
      title,
    };
    alertModalListeners.forEach((listener) => listener());
  };

  const closeAlert = () => {
    alertModalState = {
      ...alertModalState,
      open: false,
    };
    if (alertModalState.onClose) {
      alertModalState.onClose();
    }
    alertModalListeners.forEach((listener) => listener());
  };

  return {
    showAlert,
    closeAlert,
    AlertModalComponent: () => (
      <AlertModal
        open={state.open}
        onOpenChange={(open) => {
          if (!open) closeAlert();
        }}
        title={state.title}
        message={state.message}
        type={state.type}
      />
    ),
  };
}

