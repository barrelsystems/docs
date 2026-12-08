import { useRef } from "react";
import { Dialog } from "@base-ui/react/dialog";

/** Header dialogs open on press; the following click must not toggle them closed. */
export function PressDialogTrigger({
  onPress,
  ...props
}: Omit<Dialog.Trigger.Props, "onPointerDown" | "onPointerUp" | "onKeyDown" | "onClick"> & {
  onPress: () => void;
}) {
  const pressedByPointer = useRef(false);

  return (
    <Dialog.Trigger
      {...props}
      onPointerDown={(event) => {
        // Touch keeps native release activation so a scroll gesture is never a press.
        if (props.disabled || event.pointerType !== "mouse" || event.button !== 0) return;

        event.preventDefault();
        event.currentTarget.focus({ preventScroll: true });
        pressedByPointer.current = true;
        onPress();
      }}
      onPointerUp={() => {
        // Deferred so the click this pointer press produces (handled below) still
        // sees the flag before it's cleared, even if that click never arrives.
        queueMicrotask(() => {
          pressedByPointer.current = false;
        });
      }}
      onKeyDown={(event) => {
        if (props.disabled || (event.key !== "Enter" && event.key !== " ")) return;

        event.preventDefault();
        if (!event.repeat) onPress();
      }}
      onClick={(event) => {
        event.preventBaseUIHandler();
        // preventDefault on the pointerdown above stops Base UI's own click toggle,
        // but not the native click event itself, so a mouse press still reaches here.
        if (pressedByPointer.current) return;

        if (!props.disabled) onPress();
      }}
    />
  );
}
