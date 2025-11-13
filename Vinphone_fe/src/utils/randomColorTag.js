const colors = ['magenta', 'red', 'volcano', 'orange', 'gold', 'lime', 'green', 'cyan', 'blue', 'geekblue', 'purple'];

const getRandomColor = () => colors[Math.floor(Math.random() * colors.length)];

export default getRandomColor;