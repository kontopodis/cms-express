const NotificationsWindow = ({ notifications }) => {

    return <>
        <fieldset className="log">
            <legend>Session Log</legend>
            {notifications.map((n, index) => <div>{index} - {n}<br /></div>)}
        </fieldset>
    </>
}

export default NotificationsWindow