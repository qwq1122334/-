// 微信小程序模态框组件
export class ModalComponent {
  // 使用普通变量存储显示状态
  private _visible = false;
  
  // 回调函数替代Angular的output
  private _onCloseCallback: (() => void) | null = null;

  // 微信小程序组件初始化方法
  attached() {
    // 组件初始化时的逻辑
  }
  
  // 设置关闭回调
  setOnClose(callback: () => void) {
    this._onCloseCallback = callback;
  }
  
  // 设置模态框可见性
  setVisible(visible: boolean) {
    this._visible = visible;
  }
  
  // 获取模态框可见性
  get visible(): boolean {
    return this._visible;
  }

  // 关闭模态框
  onClose() {
    this._visible = false;
    // 调用回调函数
    if (this._onCloseCallback) {
      this._onCloseCallback();
    }
  }
  
  // 显示模态框
  show() {
    this._visible = true;
  }
  
  // 隐藏模态框
  hide() {
    this._visible = false;
    // 调用回调函数
    if (this._onCloseCallback) {
      this._onCloseCallback();
    }
  }
}
