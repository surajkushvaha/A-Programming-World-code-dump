let popupWindowId = null;

chrome.action.onClicked.addListener(async (tab) => {
    if (popupWindowId) {
        try {
            const window = await chrome.windows.get(popupWindowId);
            if (window) {
                chrome.windows.update(popupWindowId, { focused: true });
                return;
            }
        } catch (error) {
            popupWindowId = null;
        }
    }

    chrome.windows.create({
        url: 'index.html',
        type: 'popup',
        state: 'fullscreen',
    }, (newWindow) => {
        popupWindowId = newWindow.id;
    });
});
