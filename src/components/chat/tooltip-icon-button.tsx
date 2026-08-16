import React, { forwardRef } from "react";
import { Button, Tooltip } from "antd";
import type { ButtonProps } from "antd";

export interface TooltipIconButtonProps extends Omit<ButtonProps, "variant"> {
  tooltip?: React.ReactNode;
  side?: "top" | "left" | "right" | "bottom";
  variant?: "ghost" | "default" | "outline" | "text";
  children?: React.ReactNode;
}

export const TooltipIconButton = forwardRef<
  HTMLButtonElement,
  TooltipIconButtonProps
>(
  (
    {
      tooltip,
      side = "top",
      variant = "text",
      className = "",
      children,
      ...props
    },
    ref,
  ) => {
    const placementMap = {
      top: "top" as const,
      bottom: "bottom" as const,
      left: "left" as const,
      right: "right" as const,
    };

    let antdType: ButtonProps["type"] = "text";
    if (variant === "default") antdType = "primary";
    else if (variant === "outline") antdType = "default";
    else if (variant === "ghost" || variant === "text") antdType = "text";

    const buttonNode = (
      <Button
        ref={ref}
        type={antdType}
        shape="circle"
        className={`inline-flex items-center justify-center transition-all ${className}`}
        {...props}
      >
        {children}
      </Button>
    );

    if (!tooltip) {
      return buttonNode;
    }

    return (
      <Tooltip
        title={tooltip}
        placement={placementMap[side]}
        mouseEnterDelay={0.3}
      >
        {buttonNode}
      </Tooltip>
    );
  },
);

TooltipIconButton.displayName = "TooltipIconButton";
