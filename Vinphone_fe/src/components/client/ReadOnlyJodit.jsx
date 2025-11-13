// components/client/ReadOnlyJodit.js
import { useRef, useState } from 'react';
import JoditEditor from 'jodit-react';
import { Button } from 'antd';
import { DownOutlined, UpOutlined } from '@ant-design/icons';

const ReadOnlyJodit = ({ content, maxHeight = 500 }) => {
  const editor = useRef(null);
  const [expanded, setExpanded] = useState(false);
  
  const config = {
    readonly: true,
    toolbar: false,
    statusbar: false,
    buttons: '',
    showXPathInStatusbar: false,
    showCharsCounter: false,
    showWordsCounter: false,
    disablePlugins: 'paste,clipboard',
  };

  return (
    <div className="relative">
      <div 
        className={`overflow-hidden transition-all duration-300 ${expanded ? '' : 'max-h-[500px]'}`}
        style={{
          position: 'relative',
          maxHeight: expanded ? 'none' : `${maxHeight}px`,
        }}
      >
        <JoditEditor
          ref={editor}
          value={content}
          config={config}
          tabIndex={-1}
        />
        
        {/* Gradient overlay khi không expanded */}
        {!expanded && (
          <div 
            className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-white to-transparent pointer-events-none"
          />
        )}
      </div>
      
      <div className="flex justify-center mt-4">
        <Button 
          type="link" 
          onClick={() => setExpanded(!expanded)}
          icon={expanded ? <UpOutlined /> : <DownOutlined />}
          // style={{ color: 'red', fontSize: '18px', fontWeight: 'medium' }} 
          className='text-base font-medium !text-black hover:!text-red-500'
        >
          {expanded ? 'Thu gọn' : 'Xem thêm'}
        </Button>
      </div>
    </div>
  );
};

export default ReadOnlyJodit;