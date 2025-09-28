interface ContextMenuProps {
    parent: HTMLElement,
    items:  ContextMenuItem[]
}
interface ContextMenuItem {
    label: string,
    onClick: () => void,
    icon?: string,
    disabled?: boolean,
    subItems?: ContextMenuItem[],
    subMenu?: boolean,
    divider?: boolean,
}
export const ContextMenu = (props: ContextMenuProps) => {
    // Prevent the default context menu from showing
    const handleContextMenu = (event: MouseEvent) => {
        event.preventDefault();
        const contextMenu = document.querySelector(".context-menu") as HTMLElement;
        contextMenu.style.display = "block";
        contextMenu.style.top = `${event.clientY}px`;
        contextMenu.style.left = `${event.clientX}px`;
        // Hide the context menu when clicking outside of it
        document.addEventListener("click", () => {
            contextMenu.style.display = "none";
        }, { once: true });
        // Hide the context menu when pressing the escape key
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                contextMenu.style.display = "none";
            }
        }, { once: true });
        // Hide the context menu when clicking on a menu item
        const menuItems = document.querySelectorAll(".context-menu-item");
        menuItems.forEach((item) => {
            item.addEventListener("click", () => {
                contextMenu.style.display = "none";
            }, { once: true });
        });
    };
    // Add event listener to the parent element
    props.parent.addEventListener("contextmenu", handleContextMenu);
    return <div>
        <div className="context-menu" style={{ top: props.parent.offsetTop, left: props.parent.offsetLeft }}>
            {props.items.map((item, index) => {
                if (item.divider) {
                    return <hr key={index} className="divider" />;
                }
                return (
                    <div key={index} className={`context-menu-item ${item.disabled ? "disabled" : ""}`} onClick={item.onClick}>
                        {item.icon && <img src={item.icon} alt="" />}
                        {item.label}
                        {item.subMenu && <span className="arrow">&lt;</span>}
                    </div>
                );
            })}
        </div>
    </div>
}