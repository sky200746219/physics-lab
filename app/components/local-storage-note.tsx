import { HardDrive } from "lucide-react";

export function LocalStorageNote() {
  return (
    <div className="account-card">
      <div className="account-name">
        <HardDrive size={13} /> 本地保存
      </div>
      <h3>数据自动存在浏览器</h3>
      <p>
        这是静态网站，不需要账号。修改会自动保存在当前浏览器的 localStorage；
        清除浏览器数据或换设备后不会同步。
      </p>
      <div className="saved-time">需要长期保存时，请保留原始测量记录或自行备份浏览器数据。</div>
    </div>
  );
}
