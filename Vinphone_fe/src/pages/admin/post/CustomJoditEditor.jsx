import { useRef, useState } from 'react';
import JoditEditor from 'jodit-react';
import { Modal, Button } from 'antd';

const CustomJoditEditor = ({ value, onChange }) => {
  const editor = useRef(null);
  const [showPasteDialog, setShowPasteDialog] = useState(false);
  const [pasteContent, setPasteContent] = useState({
    text: '',
    html: '',
    containsImages: false
  });

  const handlePaste = (e) => {
    const clipboardData = e.clipboardData || window.clipboardData;
    const text = clipboardData.getData('text/plain');
    const html = clipboardData.getData('text/html');
    const containsImages = html.includes('<img');
    
    setPasteContent({
      text,
      html,
      // html: containsImages ? html : text,
      containsImages
    });
    
    setShowPasteDialog(true);
    // e.preventDefault();
  };

  const handleConfirmPaste = (shouldPaste) => {
    if (shouldPaste) {
      const contentToPaste = pasteContent.html || pasteContent.text;
      
      // Kiểm tra editor.current tồn tại và có selection
      if (editor.current && editor.current.selection) {
        try {
          editor.current.selection.insertHTML(contentToPaste);
        } catch (error) {
          console.error('Error inserting content:', error);
          // Fallback: thêm vào cuối nội dung
          onChange(value ? value + contentToPaste : contentToPaste);
        }
      } else {
        // Fallback nếu không có selection
        onChange(value ? value + contentToPaste : contentToPaste);
      }
    }
    
    setShowPasteDialog(false);
    setPasteContent({ text: '', html: '', containsImages: false });
  };

  const config = {
    readonly: false,
    events: {
      paste: handlePaste
    },
    uploader: {
      insertImageAsBase64URI: true,
      imagesExtensions: ['jpg', 'png', 'jpeg', 'gif'],
    },
    buttons: [
      'source', '|', 
      'bold', 'italic', 'underline', 'strikethrough', '|',
      'ul', 'ol', '|',
      'font', 'fontsize', 'brush', 'paragraph', '|',
      'image', 'video', 'table', 'link', '|',
      'align', 'undo', 'redo', '|',
      'hr', 'eraser', 'fullsize'
    ],
    height: 500,
    width: '100%',
  };

  const previewStyles = {
    container: {
      maxHeight: 400,
      overflow: 'auto',
      border: '1px solid #d9d9d9',
      padding: 10,
      marginTop: 10,
      backgroundColor: '#fafafa'
    },
    warning: {
      padding: 8,
      backgroundColor: '#fffbe6',
      borderRadius: 4,
      color: '#faad14',
      marginBottom: 10
    }
  };

  return (
    <>
      <JoditEditor
        ref={editor}
        value={value}
        config={config}
        onBlur={(newContent) => onChange(newContent)}
        tabIndex={1}
      />
      
      <Modal
        title={pasteContent.containsImages ? "Xác nhận Paste hình ảnh" : "Xác nhận Paste nội dung"}
        open={showPasteDialog}
        onCancel={() => handleConfirmPaste(false)}
        width={800}
        footer={[
          <Button key="cancel" onClick={() => handleConfirmPaste(false)}>
            Hủy bỏ
          </Button>,
          <Button 
            key="keep" 
            type="primary" 
            onClick={() => handleConfirmPaste(true)}
          >
            Xác nhận
          </Button>,
        ]}
      >
        <div>
          <p>Bạn có muốn chèn nội dung này vào editor?</p>
          
          {pasteContent.containsImages && (
            <div style={previewStyles.warning}>
              ⚠️ Nội dung chứa hình ảnh, kích thước file có thể lớn
            </div>
          )}
          
          <div 
            dangerouslySetInnerHTML={{ __html: pasteContent.html || pasteContent.text }}
            style={previewStyles.container}
          />
        </div>
      </Modal>
    </>
  );
};

export default CustomJoditEditor;