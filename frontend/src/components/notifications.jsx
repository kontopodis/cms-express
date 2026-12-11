const NotificationsWindow = ({ ct }) => {

    return <>
        <fieldset className="log">
            <legend>Session Log</legend>
            {ct.notifications.map((n, index) => <div>{index} - {n}<br /></div>)}
        </fieldset>
    </>
}

export default NotificationsWindow