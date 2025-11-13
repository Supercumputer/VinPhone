import React from 'react';
import { Flex, Spin } from 'antd';

const LoadingSpiner = ({ className }) => (
    <div className={`w-full h-full flex justify-center items-center ${className}`}>
        <Flex align="center" gap="middle">
            <Spin size="large" />
        </Flex>
    </div>
);

export default LoadingSpiner;