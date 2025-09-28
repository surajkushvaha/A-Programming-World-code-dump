const isOpen = function () {
    const startTime = Date.now();

    // Execute a no-op function in a way that makes use of the Function constructor
    (function () { }).constructor("debugger")();

    const endTime = Date.now();
    const timeDiff = endTime - startTime;

    // Resolve with true if time difference is greater than 100ms, indicating DevTools might be open
    return timeDiff > 100;
}
setInterval(() => {
    console.log(isOpen());
    if (isOpen()){
        console.log('this file should not visible when inspect open');
        parent.location.href = './index.html';
    }
}, 100)