export const historySearch = (action, search = null, index = null) => {

    let historySearch = JSON.parse(localStorage.getItem('historySearch')) || [];

    switch (action) {
        case 'getAll':
            return historySearch;

        case 'add':
            if (search) {

                // Kiểm tra xem search đã tồn tại trong historySearch chưa
                const index = historySearch.findIndex(item => item === search);
                if (index !== -1) {
                    break
                }

                if (historySearch.length >= 5) {
                    historySearch.shift();
                }

                historySearch.push(search);
            }

            break;

        case 'removeByIndex':
            if (index !== null && index >= 0 && index < historySearch.length) {
                historySearch.splice(index, 1);
            }

            break;

        case 'removeAll':
            historySearch = [];
            break;
    }

    localStorage.setItem('historySearch', JSON.stringify(historySearch));

}