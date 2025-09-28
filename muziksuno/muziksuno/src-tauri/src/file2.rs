use crate::file1::function1;

pub fn function2() -> String {
    let msg = function1();
    format!("{}, and function2", msg)
}
