import React from 'react'
import { HistoryOutlined, CloseOutlined } from '@ant-design/icons'

function HistoryItem({ item, index, setSearchValue, handlerDeleteHistory }) {

    return (
        <div className="block" onClick={() => {
            setSearchValue(item)
        }}>
            <div className="flex items-center py-3 cursor-pointer">
                <HistoryOutlined className="text-gray-500 text-md" />

                {/* Thông tin sản phẩm */}
                <div className="ml-4 flex justify-between items-center w-full">
                    <h2 className="text-sm">{item}</h2>
                    <CloseOutlined className="text-md font-bold" onClick={() => handlerDeleteHistory(index)} />
                </div>
            </div>
        </div>
    )
}

export default HistoryItem
